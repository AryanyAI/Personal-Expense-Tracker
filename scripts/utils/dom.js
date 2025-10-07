(function(){
  function qs(sel, root=document){ return root.querySelector(sel); }
  function qsa(sel, root=document){ return Array.from(root.querySelectorAll(sel)); }
  function el(tag, props={}, children=[]){
    const node = document.createElement(tag);
    Object.entries(props).forEach(([k,v]) => {
      if(k === 'class') node.className = v;
      else if(k === 'dataset') Object.assign(node.dataset, v);
      else if(k.startsWith('on') && typeof v === 'function') node.addEventListener(k.slice(2), v);
      else if(v !== undefined && v !== null) node.setAttribute(k, v);
    });
    if(!Array.isArray(children)) children = [children];
    children.filter(Boolean).forEach(c => node.append(c.nodeType ? c : document.createTextNode(String(c))));
    return node;
  }
  function clear(node){ while(node.firstChild) node.removeChild(node.firstChild); }
  function delegate(root, selector, eventName, handler){
    root.addEventListener(eventName, e => {
      const match = e.target.closest(selector);
      if(match && root.contains(match)) handler(e, match);
    });
  }
  window.Dom = { qs, qsa, el, clear, delegate };
})();


