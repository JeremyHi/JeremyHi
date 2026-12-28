import subprocess,json,pathlib,concurrent.futures
def fetch(t):
 name,id,fields,where,*more=t
 f=pathlib.Path(name+'.json')
 if f.exists():return
 cmd=['curl','-fsSG','--retry','2','--max-time','150','https://data.cityofnewyork.us/resource/'+id+'.json','--data-urlencode','$select='+fields,'--data-urlencode','$where='+where,'--data-urlencode','$limit=50000']
 if more:cmd+=['--data-urlencode','$order='+more[0],'--data-urlencode','$offset='+str(more[1])]
 try:
  b=subprocess.check_output(cmd);d=json.loads(b);print(name,len(d),len(b),flush=True)
  if len(d)==50000 and not more: raise ValueError('Truncated feed')
  f.write_bytes(b)
 except Exception as e: raise RuntimeError(name) from e
jobs=[('buildings','5zhs-2jue','the_geom,bin,height_roof,construction_year,ground_elevation',"bin between 1000001 and 1999999"),('parks','enfh-gkve','multipolygon,signname',"borough='M'"),('streets','inkn-q76z','the_geom,streetwidth,full_street_name,rw_type,trafdir',"boroughcode='1'"),('stores','43nn-pn8j','distinct bin,camis,dba,latitude,longitude,cuisine_description,street,building',"boro='Manhattan'"),('lakes','pjs3-c3z5','the_geom,name','within_box(the_geom,40.884,-74.022,40.697,-73.904)')]
jobs.append(("active","kcqe-vnci","*","gispropnum like 'M%' and recreation_category='Active'"))
jobs.extend([('coast','gthc-hcne','the_geom',"boroname='Manhattan'"),('trails','vjbm-hsyr','shape,park_name',"parkid like 'M%'")])
for i in range(4):jobs.append(('trees'+str(i),'hn5i-inap','location,dbh',"within_box(location,40.884,-74.022,40.697,-73.904) and tpstructure='Full'","objectid",i*50000))
if __name__=="__main__":
 with concurrent.futures.ThreadPoolExecutor(5) as ex:list(ex.map(fetch,jobs))
