// Linux sock_filter on x86-64. Reject both foreign architectures and x32 on the native architecture.
export const deniedCalls = [248, 249, 250, 321, 298, 323, 425, 426, 427] as const;

export function filter() {
  const instructions: Buffer[] = [];
  const emit = (code: number, value: number, yes = 0, no = 0) => {
    const row = Buffer.alloc(8);
    row.writeUInt16LE(code);
    row[2] = yes;
    row[3] = no;
    row.writeUInt32LE(value, 4);
    instructions.push(row);
  };
  const refuse = (errno: number) => emit(0x06, 0x00050000 + errno);
  const deny = () => refuse(1);
  emit(0x20, 4);
  emit(0x15, 0xc000003e, 1);
  deny();
  emit(0x20, 0);
  emit(0x35, 0x40000000, 0, 1);
  deny();
  for (const nr of deniedCalls) {
    emit(0x15, nr, 0, 1);
    deny();
  }
  // Room asked for without writing passes every limit on a file's size. "Not supported" makes a program write instead.
  emit(0x15, 285, 0, 1);
  refuse(95);
  // socket and socketpair take the family in the low word of args[0].
  const families = [1, 2, 10, 16];
  emit(0x15, 41, 1);
  emit(0x15, 53, 0, families.length + 2);
  emit(0x20, 16);
  for (const [i, family] of families.entries()) emit(0x15, family, families.length - i);
  deny();
  emit(0x06, 0x7fff0000);
  return Buffer.concat(instructions);
}
