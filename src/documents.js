    function cvStore(key,file){
      return new Promise((resolve,reject)=>{
        const request=storagePort.documents.open("cioratoria-aula-archivos",1);
        request.onupgradeneeded=()=>request.result.createObjectStore("cv");
        request.onerror=()=>reject(request.error);
        request.onsuccess=()=>{
          const db=request.result;
          const tx=db.transaction("cv",file?"readwrite":"readonly");
          const store=tx.objectStore("cv"),op=file?store.put(file,key):store.get(key);
          tx.oncomplete=()=>{db.close();resolve(op.result)};
          tx.onabort=()=>{db.close();reject(tx.error)};
        };
      });
    }
    async function openCV(a){
      if(!isStaff()||!a?.cvKey)return;
      try{
        const file=await cvStore(a.cvKey);
        if(!file)throw Error();
        const link=document.createElement("a");
        link.href=URL.createObjectURL(file);link.download=a.cv;link.click();
        setTimeout(()=>URL.revokeObjectURL(link.href),60000);
      }catch{alert("El documento no está en este navegador. Solicita un nuevo archivo.")}
    }


