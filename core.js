(function(g){
var F=['J1','J3','J7','M'],T={J1:'1 jour',J3:'3 jours',J7:'7 jours',M:'Mensuel'};
var TARIF={J1:[300,0.1],J3:[500,0.1],J7:[1000,0.05],M:[3000,0]},BASCULE='2026-11-01';
function tarif(f,date){return date>=BASCULE?{prix:TARIF[f][0],taux:TARIF[f][1]}:null;}
function mk(o){return Object.assign({d:0,v:0,c:0,ca:0,comm:0,note:'',ref:null,src:''},o);}
function negate(m,id,note){return mk({id:id,date:m.date,mois:m.mois,rev:m.rev,f:m.f,type:'annulation',d:-m.d,v:-m.v,c:-m.c,ca:-m.ca,comm:-m.comm,ref:m.id,note:note||'Annulation du mouvement #'+m.id});}
function fromImport(data,startId){
  var out=[],id=startId;
  data.revendeurs.forEach(function(r){
    var d0=r.comptages[0].mois+'-01';
    F.forEach(function(f){ if(r.ouverture[f]!=null) out.push(mk({id:id++,date:d0,mois:d0.slice(0,7),rev:r.nom,f:f,type:'ouverture',d:r.ouverture[f],src:'import',note:'Stock de départ'})); });
    r.comptages.forEach(function(c){
      var date=c.mois+'-01';
      c.lignes.forEach(function(l){
        var b={date:date,mois:c.mois,rev:r.nom,f:l.f,src:'import '+l.cell,note:'Comptage '+c.num+' '+c.feuille+(l.note?' ('+l.note+')':'')};
        if(l.ajout) out.push(mk(Object.assign({id:id++,type:l.ajout>0?'appro':'retour',d:l.ajout},b)));
        if(l.vendus) out.push(mk(Object.assign({id:id++,type:'vente',v:l.vendus,ca:l.prix*l.vendus,comm:l.comm||0},b)));
      });
    });
  });
  return out;
}
function stock(ms,rev){var s={J1:0,J3:0,J7:0,M:0};ms.forEach(function(m){if(m.rev===rev)s[m.f]+=m.d-m.v+m.c;});return s;}
function stats(ms,flt){
  var t={dist:0,vend:0,rest:0,ca:0,comm:0};
  ms.forEach(function(m){if(flt&&!flt(m))return;t.dist+=m.d;t.vend+=m.v;t.rest+=m.d-m.v+m.c;t.ca+=m.ca;t.comm+=m.comm;});
  t.net=t.ca-t.comm;return t;
}
g.FCK={F:F,T:T,TARIF:TARIF,BASCULE:BASCULE,tarif:tarif,mk:mk,negate:negate,fromImport:fromImport,stock:stock,stats:stats};
if(typeof module!=='undefined')module.exports=g.FCK;
})(typeof window!=='undefined'?window:globalThis);
