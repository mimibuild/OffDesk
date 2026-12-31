function streetView(){
 halt();closeUp=true;
 $('map').classList.add('closer');
 stage.querySelector('.pop').setAttribute('aria-label','读手记');
 moveTo(projects[selected].ll,2.85,false,controls);
}
function midView(){
 halt();closeUp=false;
 $('map').classList.remove('closer');
 stage.querySelector('.pop').setAttribute('aria-label','放大'+projects[selected].name+'贴片');
 moveTo(projects[selected].ll,1.24,false,controls);
}
