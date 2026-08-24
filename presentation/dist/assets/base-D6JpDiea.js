import{$t as e,At as t,Bt as n,Et as r,Mt as i,Pt as a,Rt as o,T as s,tn as c,w as l,wt as u,x as d,y as f}from"./index-CO4Z3abw.js";import{i as p,n as m,r as h}from"./zod-C0hpz2Xk.js";var g={name:`chevron-down`,meta:{tags:[`chevron-down`,`down`,`fall`,`decrease`,`lower`]},svg:{xmlns:`http://www.w3.org/2000/svg`,width:20,height:20,viewBox:`0 0 20 20`,fill:`none`},nodes:[[`path`,{d:`M14.4697 6.96973C14.7626 6.67684 15.2374 6.67684 15.5303 6.96973C15.8232 7.26262 15.8232 7.73738 15.5303 8.03028L10.5303 13.0303C10.2374 13.3232 9.76262 13.3232 9.46972 13.0303L4.46972 8.03028C4.17683 7.73738 4.17683 7.26262 4.46972 6.96973C4.76262 6.67684 5.23738 6.67684 5.53027 6.96973L10 11.4395L14.4697 6.96973Z`,fill:`currentColor`,key:`a1s1p6`}]]},_=t({name:`ChevronDown`,inheritAttrs:!1,__name:`chevron-down`,setup(t){let{Icon:n}=d(g);return(t,r)=>(o(),u(e(n),c(i(t.$attrs)),null,16))}}),v={name:`search`,meta:{tags:[`search`,`find`,`query`,`lookup`,`discover`]},svg:{xmlns:`http://www.w3.org/2000/svg`,width:20,height:20,viewBox:`0 0 20 20`,fill:`none`},nodes:[[`path`,{d:`M8.76953 1.25C12.9226 1.25 16.2898 4.61656 16.29 8.76953C16.29 10.576 15.6515 12.2326 14.5898 13.5293L18.5303 17.4697C18.823 17.7626 18.8231 18.2374 18.5303 18.5303C18.2374 18.8231 17.7626 18.823 17.4697 18.5303L13.5293 14.5898C12.2326 15.6515 10.576 16.29 8.76953 16.29C4.61656 16.2898 1.25 12.9226 1.25 8.76953C1.25025 4.61672 4.61672 1.25025 8.76953 1.25ZM8.76953 2.75C5.44515 2.75025 2.75025 5.44514 2.75 8.76953C2.75 12.0941 5.44499 14.7898 8.76953 14.79C12.0943 14.79 14.79 12.0943 14.79 8.76953C14.7898 5.445 12.0941 2.75 8.76953 2.75Z`,fill:`currentColor`,key:`nt0lcw`}]]},y=t({name:`Search`,inheritAttrs:!1,__name:`search`,setup(t){let{Icon:n}=d(v);return(t,r)=>(o(),u(e(n),c(i(t.$attrs)),null,16))}});function b(){let e=l();function t({group:t=`app-confirm`,header:n=`Confirmación`,message:r,icon:i,severity:a,confirmar:o,cancelar:s,acceptProps:c,rejectProps:l,accept:u,reject:d,position:f,onShow:p,onHide:m}){e.require({group:t,header:n,message:r,icon:i,severity:a,acceptProps:{...o&&{label:o},...c},rejectProps:{...s&&{label:s},...l},accept:u,reject:d,position:f,onShow:p,onHide:m})}function n({header:t,message:n,severity:r=`warn`,boton:i=`Entendido`,onHide:a}={}){e.require({group:`app-confirm`,header:t,message:n,severity:r,acceptProps:{label:i,severity:`secondary`},rejectProps:null,onHide:a})}function r(e,t){n({header:`No se pudo completar`,message:e?.response?.data?.message??t,severity:`danger`})}return{ask:t,avisar:n,avisarError:r,close:e.close}}var x={name:`IconField`,extends:{name:`BaseIconField`,extends:f,style:s.extend({name:`iconfield`,style:`
    .p-iconfield {
        position: relative;
        display: block;
    }

    .p-inputicon {
        position: absolute;
        top: 50%;
        margin-top: calc(-1 * (dt('icon.size') / 2));
        color: dt('iconfield.icon.color');
        line-height: 1;
        z-index: 1;
    }

    .p-iconfield .p-inputicon:first-child {
        inset-inline-start: dt('form.field.padding.x');
    }

    .p-iconfield .p-inputicon:last-child {
        inset-inline-end: dt('form.field.padding.x');
    }

    .p-iconfield .p-inputtext:not(:first-child),
    .p-iconfield .p-inputwrapper:not(:first-child) .p-inputtext {
        padding-inline-start: calc((dt('form.field.padding.x') * 2) + dt('icon.size'));
    }

    .p-iconfield .p-inputtext:not(:last-child) {
        padding-inline-end: calc((dt('form.field.padding.x') * 2) + dt('icon.size'));
    }

    .p-iconfield:has(.p-inputfield-sm) .p-inputicon {
        font-size: dt('form.field.sm.font.size');
        width: dt('form.field.sm.font.size');
        height: dt('form.field.sm.font.size');
        margin-top: calc(-1 * (dt('form.field.sm.font.size') / 2));
    }

    .p-iconfield:has(.p-inputfield-lg) .p-inputicon {
        font-size: dt('form.field.lg.font.size');
        width: dt('form.field.lg.font.size');
        height: dt('form.field.lg.font.size');
        margin-top: calc(-1 * (dt('form.field.lg.font.size') / 2));
    }
`,classes:{root:`p-iconfield`}}),provide:function(){return{$pcIconField:this,$parentInstance:this}}},inheritAttrs:!1};function S(e,t,i,s,c,l){return o(),r(`div`,a({class:e.cx(`root`)},e.ptmi(`root`)),[n(e.$slots,`default`)],16)}x.render=S;var C={name:`InputIcon`,extends:{name:`BaseInputIcon`,extends:f,style:s.extend({name:`inputicon`,classes:{root:`p-inputicon`}}),props:{class:null},provide:function(){return{$pcInputIcon:this,$parentInstance:this}}},inheritAttrs:!1,computed:{containerClass:function(){return[this.cx(`root`),this.class]}}};function w(e,t,i,s,c,l){return o(),r(`span`,a({class:l.containerClass},e.ptmi(`root`),{"aria-hidden":`true`}),[n(e.$slots,`default`)],16)}C.render=w,p(h()),p({customError:e=>{let t=e.path?.[e.path.length-1];if(e.input===void 0)return`El campo es requerido.`;if(e.code===`too_big`)switch(e.origin){case`number`:case`int`:case`bigint`:return`El valor debe ser menor a ${e.maximum}`;case`string`:return`El campo no puede tener más de ${e.maximum} ${e.maximum===1?`carácter`:`caracteres`}`;case`date`:return`La fecha no puede ser mayor a ${e.maximum}.`}if(e.code===`too_small`)switch(e.origin){case`number`:case`int`:case`bigint`:return`El campo debe ser mayor a ${e.minimum}.`;case`date`:return`La fecha no puede ser menor a ${e.minimum}.`;case`string`:return`El campo no puede tener menos de ${e.minimum} ${e.minimum===1?`caractér`:`caracteres`}.`}if(e.code===`invalid_type`)switch(e.expected){case`number`:case`int`:case`bigint`:case`date`:case`string`:return`${String(t??`Campo`)} debe ser de tipo ${e.expected}`}}});var T=m;export{y as a,b as i,C as n,_ as o,x as r,T as t};