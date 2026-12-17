// llrun: apply a Landlock domain, then exec. ABI 8 (kernel 7.0).
//  -C        handle TCP connect: every connect refused except ports given with -c
//  -c PORT   allow TCP connect to PORT (any address)
//  -B        handle TCP bind (no bind allowed except -b ports)   -b PORT
//  -a        scope abstract unix sockets (no connect to one created outside this domain)
//  -s        scope signals
//  -F        handle all filesystem accesses; allow only beneath -r (read/exec) and -w (everything) paths
#define _GNU_SOURCE
#include <linux/landlock.h>
#include <sys/syscall.h>
#include <sys/prctl.h>
#include <fcntl.h>
#include <stdio.h>
#include <stdlib.h>
#include <string.h>
#include <unistd.h>
#include <errno.h>
static int add_net(int fd, __u64 acc, int port){ struct landlock_net_port_attr a={.allowed_access=acc,.port=port};
  return syscall(SYS_landlock_add_rule,fd,LANDLOCK_RULE_NET_PORT,&a,0); }
static int add_path(int fd, __u64 acc, const char*p){ int pf=open(p,O_PATH|O_CLOEXEC); if(pf<0){perror(p);return -1;}
  struct landlock_path_beneath_attr a={.allowed_access=acc,.parent_fd=pf}; int r=syscall(SYS_landlock_add_rule,fd,LANDLOCK_RULE_PATH_BENEATH,&a,0); close(pf); return r; }
int main(int argc,char**argv){
  int conn[64],nc=0,bnd[64],nb=0; const char*ro[64];int nro=0; const char*rw[64];int nrw=0; int C=0,B=0,A=0,S=0,F=0,i=1;
  for(;i<argc;i++){ if(!strcmp(argv[i],"--")){i++;break;}
    if(!strcmp(argv[i],"-C"))C=1; else if(!strcmp(argv[i],"-B"))B=1; else if(!strcmp(argv[i],"-a"))A=1; else if(!strcmp(argv[i],"-s"))S=1; else if(!strcmp(argv[i],"-F"))F=1;
    else if(!strcmp(argv[i],"-c"))conn[nc++]=atoi(argv[++i]); else if(!strcmp(argv[i],"-b"))bnd[nb++]=atoi(argv[++i]);
    else if(!strcmp(argv[i],"-r"))ro[nro++]=argv[++i]; else if(!strcmp(argv[i],"-w"))rw[nrw++]=argv[++i];
    else {fprintf(stderr,"llrun: bad arg %s\n",argv[i]);return 2;} }
  if(i>=argc){fprintf(stderr,"usage: llrun [opts] -- cmd\n");return 2;}
  __u64 fsall=(LANDLOCK_ACCESS_FS_IOCTL_DEV<<1)-1;
  __u64 fsro=LANDLOCK_ACCESS_FS_EXECUTE|LANDLOCK_ACCESS_FS_READ_FILE|LANDLOCK_ACCESS_FS_READ_DIR;
  struct landlock_ruleset_attr ra={0};
  if(F) ra.handled_access_fs=fsall;
  if(C) ra.handled_access_net|=LANDLOCK_ACCESS_NET_CONNECT_TCP;
  if(B) ra.handled_access_net|=LANDLOCK_ACCESS_NET_BIND_TCP;
  if(A) ra.scoped|=LANDLOCK_SCOPE_ABSTRACT_UNIX_SOCKET;
  if(S) ra.scoped|=LANDLOCK_SCOPE_SIGNAL;
  int fd=syscall(SYS_landlock_create_ruleset,&ra,sizeof ra,0); if(fd<0){perror("landlock_create_ruleset");return 3;}
  for(int k=0;k<nc;k++) if(add_net(fd,LANDLOCK_ACCESS_NET_CONNECT_TCP,conn[k])){perror("add connect rule");return 3;}
  for(int k=0;k<nb;k++) if(add_net(fd,LANDLOCK_ACCESS_NET_BIND_TCP,bnd[k])){perror("add bind rule");return 3;}
  for(int k=0;k<nro;k++) if(add_path(fd,fsro,ro[k])) return 3;
  for(int k=0;k<nrw;k++) if(add_path(fd,fsall,rw[k])) return 3;
  if(prctl(PR_SET_NO_NEW_PRIVS,1,0,0,0)){perror("no_new_privs");return 3;}
  if(syscall(SYS_landlock_restrict_self,fd,0)){perror("landlock_restrict_self");return 3;}
  close(fd); execvp(argv[i],argv+i); perror("execvp"); return 127; }
