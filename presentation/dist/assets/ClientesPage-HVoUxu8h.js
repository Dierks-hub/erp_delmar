import{A as e,C as t,E as n,L as r,O as i,P as a,S as o,X as s,c,it as l,j as u,l as d,m as f,o as p,p as m,r as h,s as g,u as _,vt as v,xt as y,z as b}from"./runtime-core.esm-bundler-D1X9lPfS.js";import{t as x}from"./box-Uhjl1Vwp.js";import{a as S,f as C,i as w,l as T,n as E,o as D,r as O,t as k}from"./base-cBp0EsKn.js";import{n as A,t as ee}from"./menu-ak1ds-YS.js";import{at as j,h as M,l as N,n as P,s as F,st as I,y as L}from"./index-zMtNZqVR.js";import{t as R}from"./card-BtWb3Sjq.js";import{t as z}from"./clientes-DPlzxpzu.js";import{t as te}from"./useConfirmDialog-B5xCEiKu.js";import{t as B}from"./useAbrirNuevo-DpCWg1BG.js";import{t as V}from"./textarea-DLrzZPXA.js";var H=M.extend({name:`avatar`,style:`
    .p-avatar {
        display: inline-flex;
        align-items: center;
        justify-content: center;
        width: dt('avatar.width');
        height: dt('avatar.height');
        font-weight: dt('avatar.font.weight');
        font-size: dt('avatar.font.size');
        background: dt('avatar.background');
        color: dt('avatar.color');
        border-radius: dt('avatar.border.radius');
    }

    .p-avatar-image {
        background: transparent;
    }

    .p-avatar-circle {
        border-radius: 50%;
    }

    .p-avatar-circle img {
        border-radius: 50%;
    }

    .p-avatar-icon {
        font-size: dt('avatar.icon.size');
        width: dt('avatar.icon.size');
        height: dt('avatar.icon.size');
    }

    .p-avatar img {
        width: 100%;
        height: 100%;
    }

    .p-avatar-lg {
        width: dt('avatar.lg.width');
        height: dt('avatar.lg.width');
        font-size: dt('avatar.lg.font.size');
    }

    .p-avatar-lg .p-avatar-icon {
        font-size: dt('avatar.lg.icon.size');
        width: dt('avatar.lg.icon.size');
        height: dt('avatar.lg.icon.size');
    }

    .p-avatar-xl {
        width: dt('avatar.xl.width');
        height: dt('avatar.xl.width');
        font-size: dt('avatar.xl.font.size');
    }

    .p-avatar-xl .p-avatar-icon {
        font-size: dt('avatar.xl.icon.size');
        width: dt('avatar.xl.icon.size');
        height: dt('avatar.xl.icon.size');
    }

    .p-avatar-group {
        display: flex;
        align-items: center;
    }

    .p-avatar-group .p-avatar + .p-avatar {
        margin-inline-start: dt('avatar.group.offset');
    }

    .p-avatar-group .p-avatar {
        border: 2px solid dt('avatar.group.border.color');
    }

    .p-avatar-group .p-avatar-lg + .p-avatar-lg {
        margin-inline-start: dt('avatar.lg.group.offset');
    }

    .p-avatar-group .p-avatar-xl + .p-avatar-xl {
        margin-inline-start: dt('avatar.xl.group.offset');
    }
`,classes:{root:function(e){var t=e.props;return[`p-avatar p-component`,{"p-avatar-image":t.image!=null,"p-avatar-circle":t.shape===`circle`,"p-avatar-lg":t.size===`large`,"p-avatar-xl":t.size===`xlarge`}]},label:`p-avatar-label`,icon:`p-avatar-icon`}}),U={name:`BaseAvatar`,extends:N,props:{label:{type:String,default:null},icon:{type:String,default:null},image:{type:String,default:null},size:{type:String,default:`normal`},shape:{type:String,default:`square`},ariaLabelledby:{type:String,default:null},ariaLabel:{type:String,default:null}},style:H,provide:function(){return{$pcAvatar:this,$parentInstance:this}}};function W(e){"@babel/helpers - typeof";return W=typeof Symbol==`function`&&typeof Symbol.iterator==`symbol`?function(e){return typeof e}:function(e){return e&&typeof Symbol==`function`&&e.constructor===Symbol&&e!==Symbol.prototype?`symbol`:typeof e},W(e)}function G(e,t,n){return(t=K(t))in e?Object.defineProperty(e,t,{value:n,enumerable:!0,configurable:!0,writable:!0}):e[t]=n,e}function K(e){var t=q(e,`string`);return W(t)==`symbol`?t:t+``}function q(e,t){if(W(e)!=`object`||!e)return e;var n=e[Symbol.toPrimitive];if(n!==void 0){var r=n.call(e,t);if(W(r)!=`object`)return r;throw TypeError(`@@toPrimitive must return a primitive value.`)}return(t===`string`?String:Number)(e)}var J={name:`Avatar`,extends:U,inheritAttrs:!1,emits:[`error`],methods:{onError:function(e){this.$emit(`error`,e)}},computed:{dataP:function(){return L(G(G({},this.shape,this.shape),this.size,this.size))}}},Y=[`aria-labelledby`,`aria-label`,`data-p`],X=[`data-p`],Z=[`data-p`],Q=[`src`,`alt`,`data-p`];function ne(e,n,r,o,s,l){return i(),_(`div`,t({class:e.cx(`root`),"aria-labelledby":e.ariaLabelledby,"aria-label":e.ariaLabel},e.ptmi(`root`),{"data-p":l.dataP}),[u(e.$slots,`default`,{},function(){return[e.label?(i(),_(`span`,t({key:0,class:e.cx(`label`)},e.ptm(`label`),{"data-p":l.dataP}),y(e.label),17,X)):e.$slots.icon?(i(),c(a(e.$slots.icon),{key:1,class:v(e.cx(`icon`))},null,8,[`class`])):e.icon?(i(),_(`span`,t({key:2,class:[e.cx(`icon`),e.icon]},e.ptm(`icon`),{"data-p":l.dataP}),null,16,Z)):e.image?(i(),_(`img`,t({key:3,src:e.image,alt:e.ariaLabel,onError:n[0]||=function(){return l.onError&&l.onError.apply(l,arguments)}},e.ptm(`image`),{"data-p":l.dataP}),null,16,Q)):d(``,!0)]})],16,Y)}J.render=ne;function $(e){return k.preprocess(e=>typeof e==`string`&&e.trim()===``?void 0:e,e.optional())}var re=class e{static base(){return k.object({rut:$(k.string().trim().regex(/^\d{7,8}-[\dkK]$/,`Formato de RUT inválido (ej: 12345678-9)`)),nombre:k.string().trim().min(1).max(255),email:$(k.string().trim().email()),telefono:$(k.string().trim().max(50)),direccion:$(k.string().trim().max(255)),notas:$(k.string().trim())}).strict()}static insertCliente(t){return e.base().safeParse(t)}},ie={class:`flex flex-col gap-1`},ae={class:`grid grid-cols-2 gap-3`},oe={class:`flex flex-col gap-1`},se={class:`flex flex-col gap-1`},ce={class:`flex flex-col gap-1`},le={class:`flex flex-col gap-1`},ue={class:`flex flex-col gap-1`},de={key:0,class:`text-sm text-red-600`},fe={class:`flex justify-end gap-2`},pe={__name:`NewClientDialog`,props:o({client:{type:Object,default:null}},{visible:{type:Boolean,default:!1},visibleModifiers:{}}),emits:[`update:visible`],setup(e){let t=r(e,`visible`),n=e,a=z(),o=p(()=>!!n.client),u=E(re.base()),h=p(()=>n.client?{rut:n.client.rut??``,nombre:n.client.nombre,email:n.client.email??``,telefono:n.client.telefono??``,direccion:n.client.direccion??``,notas:n.client.notas??``}:{rut:``,nombre:``,email:``,telefono:``,direccion:``,notas:``}),v=s(null);function x(){t.value=!1,v.value=null}async function S({valid:e,values:t,reset:r}){if(!e)return;v.value=null;let i={nombre:t.nombre,rut:t.rut||null,email:t.email||null,telefono:t.telefono||null,direccion:t.direccion||null,notas:t.notas||null};try{o.value?(await a.updateCliente(n.client.id,i),j.success(`Cliente actualizado correctamente.`)):(await a.createCliente(i),j.success(`Cliente guardado correctamente.`)),r(),x()}catch(e){let t=e.response?.data?.message??`No se pudo guardar el cliente.`;v.value=t,j.error(t)}}return(e,n)=>{let r=D,s=w,p=V,C=F,T=P;return i(),c(T,{visible:t.value,"onUpdate:visible":n[0]||=e=>t.value=e,modal:``,header:o.value?`Editar cliente`:`Nuevo cliente`,class:`w-[95vw] max-w-md`,onHide:x},{default:b(()=>[f(l(O),{resolver:l(u),initialValues:h.value,class:`flex flex-col gap-3`,onSubmit:S},{default:b(e=>[g(`div`,ie,[n[1]||=g(`label`,{class:`text-sm`,for:`nombre`},`Nombre`,-1),f(r,{id:`nombre`,name:`nombre`,placeholder:`Ej: Juan Pérez`,invalid:e.nombre?.invalid,fluid:``},null,8,[`invalid`]),f(I,null,{default:b(()=>[e.nombre?.invalid?(i(),c(s,{key:0,severity:`error`,variant:`simple`,size:`small`},{default:b(()=>[m(y(e.nombre.error?.message),1)]),_:2},1024)):d(``,!0)]),_:2},1024)]),g(`div`,ae,[g(`div`,oe,[n[2]||=g(`label`,{class:`text-sm`,for:`rut`},`RUT`,-1),f(r,{id:`rut`,name:`rut`,placeholder:`12345678-9`,invalid:e.rut?.invalid,fluid:``},null,8,[`invalid`]),f(I,null,{default:b(()=>[e.rut?.invalid?(i(),c(s,{key:0,severity:`error`,variant:`simple`,size:`small`},{default:b(()=>[m(y(e.rut.error?.message),1)]),_:2},1024)):d(``,!0)]),_:2},1024)]),g(`div`,se,[n[3]||=g(`label`,{class:`text-sm`,for:`telefono`},`Teléfono`,-1),f(r,{id:`telefono`,name:`telefono`,placeholder:`+56 9 1234 5678`,invalid:e.telefono?.invalid,fluid:``},null,8,[`invalid`]),f(I,null,{default:b(()=>[e.telefono?.invalid?(i(),c(s,{key:0,severity:`error`,variant:`simple`,size:`small`},{default:b(()=>[m(y(e.telefono.error?.message),1)]),_:2},1024)):d(``,!0)]),_:2},1024)])]),g(`div`,ce,[n[4]||=g(`label`,{class:`text-sm`,for:`email`},`Email`,-1),f(r,{id:`email`,name:`email`,placeholder:`cliente@ejemplo.com`,invalid:e.email?.invalid,fluid:``},null,8,[`invalid`]),f(I,null,{default:b(()=>[e.email?.invalid?(i(),c(s,{key:0,severity:`error`,variant:`simple`,size:`small`},{default:b(()=>[m(y(e.email.error?.message),1)]),_:2},1024)):d(``,!0)]),_:2},1024)]),g(`div`,le,[n[5]||=g(`label`,{class:`text-sm`,for:`direccion`},`Dirección`,-1),f(r,{id:`direccion`,name:`direccion`,placeholder:`Ej: Av. Siempre Viva 123`,invalid:e.direccion?.invalid,fluid:``},null,8,[`invalid`]),f(I,null,{default:b(()=>[e.direccion?.invalid?(i(),c(s,{key:0,severity:`error`,variant:`simple`,size:`small`},{default:b(()=>[m(y(e.direccion.error?.message),1)]),_:2},1024)):d(``,!0)]),_:2},1024)]),g(`div`,ue,[n[6]||=g(`label`,{class:`text-sm`,for:`notas`},`Notas`,-1),f(p,{id:`notas`,name:`notas`,placeholder:`Ej: Prefiere que lo contacten por WhatsApp`,invalid:e.notas?.invalid,rows:`2`,fluid:``},null,8,[`invalid`]),f(I,null,{default:b(()=>[e.notas?.invalid?(i(),c(s,{key:0,severity:`error`,variant:`simple`,size:`small`},{default:b(()=>[m(y(e.notas.error?.message),1)]),_:2},1024)):d(``,!0)]),_:2},1024)]),v.value?(i(),_(`p`,de,y(v.value),1)):d(``,!0),g(`div`,fe,[f(C,{label:`Cancelar`,severity:`secondary`,text:``,type:`button`,onClick:x}),f(C,{label:`Guardar`,type:`submit`,loading:o.value?l(a).updating:l(a).creating},null,8,[`loading`])])]),_:1},8,[`resolver`,`initialValues`])]),_:1},8,[`visible`,`header`])}}},me={class:`flex flex-col gap-4`},he={key:0,class:`text-red-600`},ge={key:1,class:`text-gray-500`},_e={key:2,class:`flex flex-col items-center justify-center gap-2 p-10`},ve={class:`grid grid-cols-1 gap-2 sm:grid-cols-2 lg:grid-cols-3`},ye={class:`flex items-center gap-2`},be={class:`flex flex-1 flex-col`},xe={class:`flex items-center justify-between gap-2`},Se={class:`text-sm font-extrabold`},Ce={key:0,class:`text-xs text-gray-500`},we={key:1,class:`text-xs text-gray-500`},Te={__name:`ClientesPage`,setup(t){let r=z(),a=te(),o=s(``),u=s(!1),m=s(null);B(O);let v=s({});function w(e){return[{label:`Editar`,command:()=>{m.value=e,u.value=!0}},{label:`Eliminar`,command:()=>E(e)}]}function E(e){a.ask({header:`Eliminar cliente`,message:`¿Seguro que querés eliminar a "${e.nombre}"? Esta acción no se puede deshacer.`,accept:async()=>{try{await r.deleteCliente(e.id),j.success(`Cliente eliminado.`)}catch(e){j.error(e.response?.data?.message??`No se pudo eliminar el cliente.`)}}})}function O(){m.value=null,u.value=!0}function k(e,t){v.value[t]?.toggle(e)}let M=p(()=>{let e=o.value.trim().toLowerCase();return e?r.clientes.filter(t=>t.nombre.toLowerCase().includes(e)):r.clientes});return n(()=>{r.fetchClientes()}),(t,n)=>{let a=S,s=D,p=T,E=J,O=F,j=ee,N=R;return i(),_(`div`,me,[f(p,null,{default:b(()=>[f(a,null,{default:b(()=>[f(l(C),{size:16})]),_:1}),f(s,{class:`py-2! rounded-2xl!`,modelValue:o.value,"onUpdate:modelValue":n[0]||=e=>o.value=e,placeholder:`Buscar cliente...`,fluid:``},null,8,[`modelValue`])]),_:1}),l(r).error?(i(),_(`p`,he,`No se pudieron cargar los clientes.`)):l(r).loading?(i(),_(`p`,ge,`Cargando clientes...`)):l(r).clientes.length?d(``,!0):(i(),_(`div`,_e,[f(l(x),{class:`text-gray-500`,size:40}),n[2]||=g(`p`,{class:`font-medium text-gray-500`},`Todavía no cargaste ningún cliente`,-1),n[3]||=g(`p`,{class:`text-sm text-gray-400`},`Usá el botón "+" para agregar el primero`,-1)])),g(`div`,ve,[(i(!0),_(h,null,e(M.value,e=>(i(),c(N,{key:e.id,class:`relative`},{content:b(()=>[g(`div`,ye,[f(E,{label:e.nombre.charAt(0),shape:`circle`,size:`large`,class:`bg-cobalt-blue text-white`},null,8,[`label`]),g(`div`,be,[g(`div`,xe,[g(`span`,Se,y(e.nombre),1),f(O,{severity:`secondary`,variant:`text`,"aria-label":`Más opciones`,rounded:``,onClick:t=>k(t,e.id)},{default:b(()=>[f(l(A),{size:16})]),_:1},8,[`onClick`])]),e.email?(i(),_(`span`,Ce,y(e.email),1)):d(``,!0),e.telefono?(i(),_(`span`,we,y(e.telefono),1)):d(``,!0)])]),f(j,{ref_for:!0,ref:t=>v.value[e.id]=t,model:w(e),popup:``,class:`w-auto`},null,8,[`model`])]),_:2},1024))),128))]),f(pe,{visible:u.value,"onUpdate:visible":n[1]||=e=>u.value=e,client:m.value},null,8,[`visible`,`client`])])}}};export{Te as default};