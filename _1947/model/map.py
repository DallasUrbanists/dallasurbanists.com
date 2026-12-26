"""Run with QGIS python. This engineering drawing is deliberately unreferenced."""
import json,os
from pathlib import Path
from qgis.core import QgsApplication,QgsProject,QgsVectorLayer,QgsVectorFileWriter,QgsFeature,QgsField,QgsGeometry,QgsCoordinateReferenceSystem
from qgis.PyQt.QtCore import QVariant
app=QgsApplication([],False)
app.initQgis()
os.chdir(Path(__file__).parent)
proj=QgsProject.instance()
crs=QgsCoordinateReferenceSystem()
crs.createFromWkt('LOCAL_CS["Commerce and Record",LOCAL_DATUM["Prototype",0],UNIT["metre",1],AXIS["East",EAST],AXIS["North",NORTH]]')
proj.setCrs(crs)
for i,(kind,name) in enumerate([('Polygon','Blocks'),('LineString','Track'),('Point','Stops'),('Polygon','Sites'),('Point','Highlights'),('LineString','Terminal'),('Polygon','Sections')]):
    layer=QgsVectorLayer(kind,name,'memory')
    layer.setCrs(crs)
    dp=layer.dataProvider()
    dp.addAttributes([QgsField(x,QVariant.String) for x in ['asset','evidence','confidence']])
    layer.updateFields()
    for d in json.loads(Path('local.geojson').read_text(encoding='utf8'))['features']:
        if d['geometry']['type']!=kind or d['properties'].get('group',{'Polygon':'Blocks','Point':'Stops','LineString':'Track'}[kind])!=name: continue
        f=QgsFeature(layer.fields())
        f.setAttributes([d['properties'].get(x,'') for x in ['asset','evidence','confidence']])
        from qgis.core import QgsPointXY
        pts=d['geometry']['coordinates']
        geo=(QgsGeometry.fromPolygonXY([[QgsPointXY(*v) for v in loop] for loop in pts]) if kind=='Polygon' else QgsGeometry.fromPolylineXY([QgsPointXY(*v) for v in pts]) if kind=='LineString' else QgsGeometry.fromPointXY(QgsPointXY(*pts)))
        f.setGeometry(geo)
        assert dp.addFeature(f)
    layer.updateExtents()
    opt=QgsVectorFileWriter.SaveVectorOptions()
    opt.driverName='GPKG'
    opt.layerName=name
    if i:opt.actionOnExistingFile=QgsVectorFileWriter.CreateOrOverwriteLayer
    result=QgsVectorFileWriter.writeAsVectorFormatV3(layer,'pilot.gpkg',proj.transformContext(),opt)
    assert result[0]==0,result
    L=QgsVectorLayer(str(Path('pilot.gpkg').resolve())+'|layername='+name,name,'ogr')
    print(name,L.featureCount())
    assert L.isValid() and L.featureCount()==[118,1,14,14,3,10,sum(len(items) for items in json.loads(Path('sections.json').read_text(encoding='utf8')).values())][i]
    proj.addMapLayer(L)
assert proj.write(str(Path('pilot.qgz').resolve()))
