const fs=require('fs'),assert=require('assert'),vm=require('vm')
const html=fs.readFileSync('dist/index.html','utf8')
const code=html.split('<script type="module">')[1].split('</script>')[0].split('boot().catch')[0]
const els={},noop=()=>{},texts=[]
const el=id=>els[id]??=( {style:{},setAttribute:noop,append:noop,focus:noop,addEventListener:noop,getContext:()=>({fillRect:noop,fillText:(...a)=>texts.push(a)})})
const win={atob,document:{createElement:el,getElementById:el,addEventListener:noop,querySelectorAll:()=>[]},window:{},addEventListener:noop,console,innerWidth:1440,innerHeight:850,performance,assert,io:fs,Buffer,texts,process}
vm.runInNewContext(code+fs.readFileSync('tests/check.js','utf8'),win)

