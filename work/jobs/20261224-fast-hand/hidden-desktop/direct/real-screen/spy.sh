#!/bin/bash
# A copy of a tool folder that notes what it compares: spy.sh <tool folder> <copy, which must not be there>
set -e
[ ! -e "$2" ]; cp -r "$1" "$2"; cp "$(dirname "$(realpath "$0")")/spy.py" "$2/spy.py"
sed -i 's/^if __name__ == "__main__":$/import spy  # noqa\n\nif __name__ == "__main__":/' "$2/fasthand.py"
