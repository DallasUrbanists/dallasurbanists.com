from PySide6.QtGui import *
from PySide6.QtCore import *
from PySide6.QtOpenGL import *
import os,sys,json,re
from pathlib import Path
src=Path('src/render.ts').read_text(encoding='utf-8')
vs,fs=re.findall(r'const [vf]s=`([^`]+)`',src)
os.chdir('./.renders')
app=QGuiApplication([])
s=QOffscreenSurface()
s.create()
ctx=QOpenGLContext()
assert ctx.create() and ctx.makeCurrent(s)
gl=ctx.functions()
print(ctx.format().version())
w=int(os.environ.get('DALLAS_TEST_WIDTH','1600'))
h=round(w*.59)
fb=QOpenGLFramebufferObject(w,h,QOpenGLFramebufferObject.CombinedDepthStencil)
fb.bind()
prog=QOpenGLShaderProgram()
for t,shader in [(QOpenGLShader.Vertex,vs),(QOpenGLShader.Fragment,fs)]:
 assert prog.addShaderFromSourceCode(t,'#version 120\n'+shader.replace('precision highp float;','')),prog.log()
assert prog.link()
gl.glViewport(0,0,w,h)
gl.glEnable(0x0b71)
for file in sys.argv[1:] or ['titche','display','courthouse','hall','republic','santafe','interurban','row','baker','kirby','title','ervay','neiman','bank','portal','streetcar','crossing','passage','clock','late','dresses','cases','hats','wilson','wings','wilsonNight','curve','akard','main','terminal','ruth']:
 meta=json.loads(Path(file+'.json').read_text(encoding='utf-8'))
 cam=meta['camera']
 img=QImage(2048,4096,QImage.Format_RGBA8888)
 img.fill(Qt.white)
 pen=QPainter(img)
 for k,line in enumerate(meta['signs']):
    txt,fg,bg,font=line.split('|')
    r=QRect(k%8*256,k//8*72,256,72)
    pen.fillRect(r,QColor('#'+bg))
    pen.setPen(QColor('#'+fg))
    pen.setFont(QFont('Georgia',min(56,292//len(txt)),QFont.Bold))
    pen.drawText(r,Qt.AlignCenter,txt)
 pen.end()
 tex=QOpenGLTexture(img)
 tex.bind()
 prog.bind()
 data=Path(file+'.bin').read_bytes()
 buf=QOpenGLBuffer()
 buf.create();buf.bind();buf.allocate(data,len(data))
 for k,off,n in [('position',0,3),('tint',12,3),('uv',24,2)]:
    prog.enableAttributeArray(k);prog.setAttributeBuffer(k,0x1406,off,n,32)
 for k,vals in [('place',[0,0,0,0]),('eye',[cam[x] for x in ('x','y','z','yaw')]),('lens',[cam['pitch'],cam['zoom'],w/h,0]),('sun',[0 if file in ('night','late','wilsonNight') else 1,.64,0,0])]:
    prog.setUniformValue(k,QVector4D(*vals))
 gl.glClearColor(.55,.74,.81,1.)
 gl.glClear(0x4000|0x0100)
 gl.glDrawArrays(0x0004,0,len(data)//32)
 print(file,gl.glGetError())
 fb.toImage().save(file+'.jpg',quality=94)
 buf.release();tex.release();tex.destroy()
 prog.release()
fb.release()
ctx.doneCurrent()
