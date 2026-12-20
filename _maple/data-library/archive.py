"""Zip only the files enumerated in the reviewed public catalog."""
from pathlib import Path
import sys,zipfile
folder=Path(sys.argv[1])
target=folder/sys.argv[2]
stamp=tuple(map(int,sys.argv[3].split('-')))+(0,0,0)
files=sys.argv[4:]
assert all(Path(name).name==name and (folder/name).is_file() for name in files)
with zipfile.ZipFile(target,'w')as z:
 for name in files:
  entry=zipfile.ZipInfo(name,stamp)
  z.writestr(entry,(folder/name).read_bytes(),compress_type=zipfile.ZIP_DEFLATED,compresslevel=6)
with zipfile.ZipFile(target)as z:
 assert z.namelist()==files and z.testzip() is None
 print(len(files),'archive entries verified')
