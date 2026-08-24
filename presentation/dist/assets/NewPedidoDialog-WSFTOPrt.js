import{t as e}from"./inputnumber-CY5alw7S.js";import{t}from"./select-CmBbnt5Z.js";import{t as n}from"./box-BQ4HURxz.js";import{t as r}from"./datepicker-gos7aoB9.js";import{i,t as a}from"./base-D6JpDiea.js";import{$t as o,Bt as s,C as c,Ct as l,Dt as u,Et as d,Gt as f,Ht as p,Jt as m,Kt as h,Lt as g,Nt as _,Ot as v,Pt as y,Rt as b,St as x,T as S,Tt as C,Vt as w,Xt as T,Zt as ee,_ as te,_t as ne,a as re,ct as E,d as ie,en as ae,f as oe,gt as D,ht as se,k as O,kt as k,lt as A,n as j,o as M,qt as N,rn as P,st as F,t as ce,ut as I,v as L,wt as R,xt as le,zt as ue}from"./index-CO4Z3abw.js";import{a as de,o as fe,s as pe}from"./zod-C0hpz2Xk.js";import{t as me}from"./clientes-Dgwb5ySK.js";import{t as he}from"./textarea-CqyJVDxa.js";import{t as z}from"./general-iF8EqYM_.js";import{t as ge}from"./recetas-CirM9eF-.js";var _e=D(`pedidos`,()=>{let e=T([]),t=T(!1),n=T(null),r=T(!1),i=T(!1),a=T(!1),o=T(!1),s=T(!1),c=T(null),l=T(!1),u=T(null);async function d(r){t.value=!0,n.value=null;try{let{data:t}=await j.get(`/pedidos`,{params:r?{cliente_id:r}:void 0});e.value=t}catch(e){n.value=e}finally{t.value=!1}}async function f(e){let{data:t}=await j.get(`/pedidos/${e}`);return t}async function p(e){l.value=!0,u.value=null;try{c.value=await f(e)}catch(e){u.value=e}finally{l.value=!1}}function m(t){let n=e.value.findIndex(e=>e.id===t.id);n!==-1&&(e.value[n]={...e.value[n],...t}),c.value?.id===t.id&&(c.value={...c.value,...t})}async function h(t){r.value=!0;try{let{data:n}=await j.post(`/pedidos`,t);return e.value.unshift(n),n}finally{r.value=!1}}async function g(e,t){i.value=!0;try{let{data:n}=await j.put(`/pedidos/${e}`,t);return m(n),n}finally{i.value=!1}}async function _(e,t){a.value=!0;try{let{data:n}=await j.patch(`/pedidos/${e}/estado`,{codigo:t});return m(n),n}finally{a.value=!1}}async function v(e,t){o.value=!0;try{let{data:n}=await j.patch(`/pedidos/${e}/pago`,{monto_abonado:t});return m(n),n}finally{o.value=!1}}async function y(e){s.value=!0;try{let{data:t}=await j.patch(`/pedidos/${e}/anular`);return m(t),t}finally{s.value=!1}}return{pedidos:e,loading:t,error:n,fetchPedidos:d,fetchPedidoById:f,currentPedido:c,loadingCurrentPedido:l,currentPedidoError:u,fetchCurrentPedido:p,creating:r,createPedido:h,updating:i,updatePedido:g,cambiandoEstado:a,cambiarEstado:_,registrandoPago:o,registrarPago:v,anulando:s,anularPedido:y}}),ve=D(`parametros`,()=>{let e=T({}),t=T(!1),n=T(null);function r(t){return e.value[t]??[]}async function i(r,{force:i=!1}={}){if(!i&&e.value[r])return e.value[r];t.value=!0,n.value=null;try{let{data:t}=await j.get(`/parametros/${r}`);return e.value={...e.value,[r]:t},t}catch(e){return n.value=e,[]}finally{t.value=!1}}return{porTipo:e,loading:t,error:n,get:r,fetchTipo:i}}),B={PENDIENTE:`orange`,ENTREGADO:`green`,ANULADO:`red`};function V(e){return B[e]??`gray`}function H(e){let t=Number(e?.total)||0,n=Number(e?.monto_abonado)||0,r=Math.max(t-n,0),i={abonado:n,saldo:r};return n<=0?{...i,codigo:`SIN_PAGAR`,nombre:`Sin pagar`,severidad:`danger`,color:`red`}:r>0?{...i,codigo:`ABONADO`,nombre:`Abonado`,severidad:`warn`,color:`orange`}:{...i,codigo:`PAGADO`,nombre:`Pagado`,severidad:`success`,color:`green`}}var U=S.extend({name:`togglebutton`,style:`
    .p-togglebutton {
        display: inline-flex;
        cursor: pointer;
        user-select: none;
        overflow: hidden;
        position: relative;
        color: dt('togglebutton.color');
        background: dt('togglebutton.background');
        border: 1px solid dt('togglebutton.border.color');
        padding: dt('togglebutton.padding');
        transition:
            background dt('togglebutton.transition.duration'),
            color dt('togglebutton.transition.duration'),
            border-color dt('togglebutton.transition.duration'),
            outline-color dt('togglebutton.transition.duration'),
            box-shadow dt('togglebutton.transition.duration');
        border-radius: dt('togglebutton.border.radius');
        outline-color: transparent;
        font-size: dt('togglebutton.font.size');
        font-weight: dt('togglebutton.font.weight');
    }

    .p-togglebutton-content {
        display: inline-flex;
        flex: 1 1 auto;
        align-items: center;
        justify-content: center;
        gap: dt('togglebutton.gap');
        padding: dt('togglebutton.content.padding');
        background: transparent;
        border-radius: dt('togglebutton.content.border.radius');
        transition:
            background dt('togglebutton.transition.duration'),
            color dt('togglebutton.transition.duration'),
            border-color dt('togglebutton.transition.duration'),
            outline-color dt('togglebutton.transition.duration'),
            box-shadow dt('togglebutton.transition.duration');
    }

    .p-togglebutton:not(:disabled):not(.p-togglebutton-checked):hover {
        background: dt('togglebutton.hover.background');
        color: dt('togglebutton.hover.color');
    }

    .p-togglebutton.p-togglebutton-checked {
        background: dt('togglebutton.checked.background');
        border-color: dt('togglebutton.checked.border.color');
        color: dt('togglebutton.checked.color');
    }

    .p-togglebutton-checked .p-togglebutton-content {
        background: dt('togglebutton.content.checked.background');
        box-shadow: dt('togglebutton.content.checked.shadow');
    }

    .p-togglebutton:focus-visible {
        box-shadow: dt('togglebutton.focus.ring.shadow');
        outline: dt('togglebutton.focus.ring.width') dt('togglebutton.focus.ring.style') dt('togglebutton.focus.ring.color');
        outline-offset: dt('togglebutton.focus.ring.offset');
    }

    .p-togglebutton.p-invalid {
        border-color: dt('togglebutton.invalid.border.color');
    }

    .p-togglebutton:disabled {
        opacity: 1;
        cursor: default;
        background: dt('togglebutton.disabled.background');
        border-color: dt('togglebutton.disabled.border.color');
        color: dt('togglebutton.disabled.color');
    }

    .p-togglebutton-label,
    .p-togglebutton-icon {
        position: relative;
        transition: none;
    }

    .p-togglebutton-icon {
        color: dt('togglebutton.icon.color');
    }

    .p-togglebutton:not(:disabled):not(.p-togglebutton-checked):hover .p-togglebutton-icon {
        color: dt('togglebutton.icon.hover.color');
    }

    .p-togglebutton.p-togglebutton-checked .p-togglebutton-icon {
        color: dt('togglebutton.icon.checked.color');
    }

    .p-togglebutton:disabled .p-togglebutton-icon {
        color: dt('togglebutton.icon.disabled.color');
    }

    .p-togglebutton-sm {
        padding: dt('togglebutton.sm.padding');
        font-size: dt('togglebutton.sm.font.size');
    }

    .p-togglebutton-sm .p-togglebutton-content {
        padding: dt('togglebutton.content.sm.padding');
    }

    .p-togglebutton-lg {
        padding: dt('togglebutton.lg.padding');
        font-size: dt('togglebutton.lg.font.size');
    }

    .p-togglebutton-lg .p-togglebutton-content {
        padding: dt('togglebutton.content.lg.padding');
    }

    .p-togglebutton-fluid {
        width: 100%;
    }

    .p-togglebutton-content .p-icon,
    .p-togglebutton-content .pi {
        line-height: dt('typography.line.height')
    }
`,classes:{root:function(e){var t=e.instance,n=e.props;return[`p-togglebutton p-component`,{"p-togglebutton-checked":t.active,"p-invalid":t.$invalid,"p-togglebutton-fluid":n.fluid,"p-togglebutton-sm p-inputfield-sm":n.size===`small`,"p-togglebutton-lg p-inputfield-lg":n.size===`large`}]},content:`p-togglebutton-content`,icon:`p-togglebutton-icon`,label:`p-togglebutton-label`}}),W={name:`BaseToggleButton`,extends:M,props:{onIcon:String,offIcon:String,onLabel:{type:String,default:`Yes`},offLabel:{type:String,default:`No`},readonly:{type:Boolean,default:!1},tabindex:{type:Number,default:null},ariaLabelledby:{type:String,default:null},ariaLabel:{type:String,default:null},size:{type:String,default:null},fluid:{type:Boolean,default:null}},style:U,provide:function(){return{$pcToggleButton:this,$parentInstance:this}}};function G(e){"@babel/helpers - typeof";return G=typeof Symbol==`function`&&typeof Symbol.iterator==`symbol`?function(e){return typeof e}:function(e){return e&&typeof Symbol==`function`&&e.constructor===Symbol&&e!==Symbol.prototype?`symbol`:typeof e},G(e)}function K(e,t,n){return(t=q(t))in e?Object.defineProperty(e,t,{value:n,enumerable:!0,configurable:!0,writable:!0}):e[t]=n,e}function q(e){var t=J(e,`string`);return G(t)==`symbol`?t:t+``}function J(e,t){if(G(e)!=`object`||!e)return e;var n=e[Symbol.toPrimitive];if(n!==void 0){var r=n.call(e,t);if(G(r)!=`object`)return r;throw TypeError(`@@toPrimitive must return a primitive value.`)}return(t===`string`?String:Number)(e)}var Y={name:`ToggleButton`,extends:W,inheritAttrs:!1,emits:[`change`],methods:{getPTOptions:function(e){return(e===`root`?this.ptmi:this.ptm)(e,{context:{active:this.active,disabled:this.disabled}})},onChange:function(e){!this.disabled&&!this.readonly&&(this.writeValue(!this.d_value,e),this.$emit(`change`,e))},onBlur:function(e){var t,n;(t=(n=this.formField).onBlur)==null||t.call(n,e)}},computed:{active:function(){return this.d_value===!0},hasLabel:function(){return I(this.onLabel)&&I(this.offLabel)},label:function(){return this.hasLabel?this.d_value?this.onLabel:this.offLabel:`\xA0`},dataP:function(){return O(K({checked:this.active,invalid:this.$invalid},this.size,this.size))}},directives:{ripple:L}},ye=[`tabindex`,`disabled`,`aria-pressed`,`aria-label`,`aria-labelledby`,`data-p-checked`,`data-p-disabled`,`data-p`],be=[`data-p`];function xe(e,t,n,r,i,a){var o=p(`ripple`);return m((b(),d(`button`,y({type:`button`,class:e.cx(`root`),tabindex:e.tabindex,disabled:e.disabled,"aria-pressed":e.d_value,onClick:t[0]||=function(){return a.onChange&&a.onChange.apply(a,arguments)},onBlur:t[1]||=function(){return a.onBlur&&a.onBlur.apply(a,arguments)}},a.getPTOptions(`root`),{"aria-label":e.ariaLabel,"aria-labelledby":e.ariaLabelledby,"data-p-checked":a.active,"data-p-disabled":e.disabled,"data-p":a.dataP}),[l(`span`,y({class:e.cx(`content`)},a.getPTOptions(`content`),{"data-p":a.dataP}),[s(e.$slots,`default`,{},function(){return[s(e.$slots,`icon`,{value:e.d_value,class:ae(e.cx(`icon`))},function(){return[e.onIcon||e.offIcon?(b(),d(`span`,y({key:0,class:[e.cx(`icon`),e.d_value?e.onIcon:e.offIcon]},a.getPTOptions(`icon`)),null,16)):C(``,!0)]}),l(`span`,y({class:e.cx(`label`)},a.getPTOptions(`label`)),P(a.label),17)]})],16,be)],16,ye)),[[o]])}Y.render=xe;var X=S.extend({name:`selectbutton`,style:`
    .p-selectbutton {
        display: inline-flex;
        user-select: none;
        vertical-align: bottom;
        outline-color: transparent;
        border-radius: dt('selectbutton.border.radius');
    }

    .p-selectbutton .p-togglebutton {
        border-radius: 0;
        border-width: 1px 1px 1px 0;
    }

    .p-selectbutton .p-togglebutton:focus-visible {
        position: relative;
        z-index: 1;
    }

    .p-selectbutton .p-togglebutton:first-child {
        border-inline-start-width: 1px;
        border-start-start-radius: dt('selectbutton.border.radius');
        border-end-start-radius: dt('selectbutton.border.radius');
    }

    .p-selectbutton .p-togglebutton:last-child {
        border-start-end-radius: dt('selectbutton.border.radius');
        border-end-end-radius: dt('selectbutton.border.radius');
    }

    .p-selectbutton.p-invalid {
        outline: 1px solid dt('selectbutton.invalid.border.color');
        outline-offset: 0;
    }

    .p-selectbutton-fluid {
        width: 100%;
    }
    
    .p-selectbutton-fluid .p-togglebutton {
        flex: 1 1 0;
    }
`,classes:{root:function(e){var t=e.props;return[`p-selectbutton p-component`,{"p-invalid":e.instance.$invalid,"p-selectbutton-fluid":t.fluid}]}}}),Z={name:`BaseSelectButton`,extends:M,props:{options:Array,optionLabel:null,optionValue:null,optionDisabled:null,multiple:Boolean,allowEmpty:{type:Boolean,default:!0},dataKey:null,ariaLabelledby:{type:String,default:null},size:{type:String,default:null},fluid:{type:Boolean,default:null}},style:X,provide:function(){return{$pcSelectButton:this,$parentInstance:this}}};function Q(e,t){var n=typeof Symbol<`u`&&e[Symbol.iterator]||e[`@@iterator`];if(!n){if(Array.isArray(e)||(n=Ce(e))||t){n&&(e=n);var r=0,i=function(){};return{s:i,n:function(){return r>=e.length?{done:!0}:{done:!1,value:e[r++]}},e:function(e){throw e},f:i}}throw TypeError(`Invalid attempt to iterate non-iterable instance.
In order to be iterable, non-array objects must have a [Symbol.iterator]() method.`)}var a,o=!0,s=!1;return{s:function(){n=n.call(e)},n:function(){var e=n.next();return o=e.done,e},e:function(e){s=!0,a=e},f:function(){try{o||n.return==null||n.return()}finally{if(s)throw a}}}}function Se(e){return Te(e)||we(e)||Ce(e)||$()}function $(){throw TypeError(`Invalid attempt to spread non-iterable instance.
In order to be iterable, non-array objects must have a [Symbol.iterator]() method.`)}function Ce(e,t){if(e){if(typeof e==`string`)return Ee(e,t);var n={}.toString.call(e).slice(8,-1);return n===`Object`&&e.constructor&&(n=e.constructor.name),n===`Map`||n===`Set`?Array.from(e):n===`Arguments`||/^(?:Ui|I)nt(?:8|16|32)(?:Clamped)?Array$/.test(n)?Ee(e,t):void 0}}function we(e){if(typeof Symbol<`u`&&e[Symbol.iterator]!=null||e[`@@iterator`]!=null)return Array.from(e)}function Te(e){if(Array.isArray(e))return Ee(e)}function Ee(e,t){(t==null||t>e.length)&&(t=e.length);for(var n=0,r=Array(t);n<t;n++)r[n]=e[n];return r}var De={name:`SelectButton`,extends:Z,inheritAttrs:!1,emits:[`change`],methods:{getOptionLabel:function(e){return this.optionLabel?A(e,this.optionLabel):e},getOptionValue:function(e){return this.optionValue?A(e,this.optionValue):e},getOptionRenderKey:function(e){return this.dataKey?A(e,this.dataKey):this.getOptionLabel(e)},isOptionDisabled:function(e){return this.optionDisabled?A(e,this.optionDisabled):!1},isOptionReadonly:function(e){if(this.allowEmpty)return!1;var t=this.isSelected(e);return this.multiple?t&&this.d_value.length===1:t},onOptionSelect:function(e,t,n){var r=this;if(!(this.disabled||this.isOptionDisabled(t)||this.isOptionReadonly(t))){var i=this.isSelected(t),a=this.getOptionValue(t),o;if(this.multiple)if(i){if(o=this.d_value.filter(function(e){return!F(e,a,r.equalityKey)}),!this.allowEmpty&&o.length===0)return}else o=this.d_value?[].concat(Se(this.d_value),[a]):[a];else{if(i&&!this.allowEmpty)return;o=i?null:a}this.writeValue(o,e),this.$emit(`change`,{originalEvent:e,value:o})}},isSelected:function(e){var t=!1,n=this.getOptionValue(e);if(this.multiple){if(this.d_value){var r=Q(this.d_value),i;try{for(r.s();!(i=r.n()).done;){var a=i.value;if(F(a,n,this.equalityKey)){t=!0;break}}}catch(e){r.e(e)}finally{r.f()}}}else t=F(this.d_value,n,this.equalityKey);return t},resolveIcon:function(e){return E(e)?e:ee(e)},isComponentIcon:function(e){return!!e&&!E(e)}},computed:{equalityKey:function(){return this.optionValue?null:this.dataKey},dataP:function(){return O({invalid:this.$invalid})}},directives:{ripple:L},components:{ToggleButton:Y}},Oe=[`aria-labelledby`,`data-p`];function ke(e,t,n,r,i,a){var o=w(`ToggleButton`);return b(),d(`div`,y({class:e.cx(`root`),role:`group`,"aria-labelledby":e.ariaLabelledby},e.ptmi(`root`),{"data-p":a.dataP}),[(b(!0),d(le,null,ue(e.options,function(t,n){return b(),R(o,{key:a.getOptionRenderKey(t),modelValue:a.isSelected(t),onLabel:a.getOptionLabel(t),offLabel:a.getOptionLabel(t),disabled:e.disabled||a.isOptionDisabled(t),unstyled:e.unstyled,size:e.size,readonly:a.isOptionReadonly(t),onChange:function(e){return a.onOptionSelect(e,t,n)},pt:e.ptm(`pcToggleButton`)},u({_:2},[e.$slots.option?{name:`default`,fn:N(function(){return[s(e.$slots,`option`,{option:t,index:n,icon:t.icon?a.resolveIcon(t.icon):void 0},function(){return[l(`span`,y({ref_for:!0},e.ptm(`pcToggleButton`).label),P(a.getOptionLabel(t)),17)]})]}),key:`0`}:void 0]),1032,[`modelValue`,`onLabel`,`offLabel`,`disabled`,`unstyled`,`size`,`readonly`,`onChange`,`pt`])}),128))],16,Oe)}De.render=ke;function Ae(e){return a.preprocess(e=>typeof e==`string`&&e.trim()===``?void 0:e,e.optional())}var je=class e{static base(){return a.object({cliente_id:a.coerce.number().int().positive().nullable().optional(),canal_id:a.coerce.number().int().positive().nullable().optional(),medio_pago_id:a.coerce.number().int().positive().nullable().optional(),fecha_entrega:a.coerce.date().nullable().optional(),notas:Ae(a.string().trim())}).strict()}static insertPedido(t){return e.base().safeParse(t)}},Me={class:`flex flex-col gap-1`},Ne={class:`flex flex-col gap-1`},Pe={key:0,class:`flex flex-col gap-3`},Fe={class:`flex flex-col gap-1`},Ie={class:`flex flex-col gap-1`},Le={class:`grid grid-cols-1 gap-3 sm:grid-cols-2`},Re={class:`flex flex-col gap-1`},ze={class:`flex flex-col gap-1`},Be={class:`flex flex-col gap-1`},Ve={class:`flex flex-col gap-2`},He={class:`flex items-center gap-2`},Ue={class:`flex flex-col gap-1`},We={class:`flex flex-col gap-2`},Ge={key:0,class:`flex flex-col items-center gap-2 rounded-2xl border border-dashed border-borde p-6`},Ke={class:`grid grid-cols-[1fr_5rem_auto] items-center gap-2 sm:grid-cols-[1fr_6rem_auto]`},qe={key:0,class:`text-right text-xs text-tinta-suave`},Je={class:`font-semibold text-tinta`},Ye={class:`flex flex-col gap-1 rounded-2xl bg-tinta/5 p-3`},Xe={class:`flex justify-between text-sm text-tinta-suave`},Ze={key:0,class:`flex justify-between text-sm text-tinta-suave`},Qe={key:1,class:`flex justify-between text-sm text-tinta-suave`},$e={class:`flex justify-between text-lg font-semibold text-tinta`},et={class:`flex justify-end gap-2`},tt={__name:`NewPedidoDialog`,props:_({pedido:{type:Object,default:null}},{visible:{type:Boolean,default:!1},visibleModifiers:{}}),emits:[`update:visible`],setup(a){let s=f(a,`visible`),u=a,p=c(),m=_e(),_=ve(),y=me(),S=ge(),{avisar:w,avisarError:ee}=i();g(()=>{y.fetchClientes(),S.fetchRecetas(),_.fetchTipo(`CANAL_VENTA`),_.fetchTipo(`MEDIO_PAGO`),_.fetchTipo(`TIPO_ENTREGA`)});let E=x(()=>_.get(`CANAL_VENTA`)),ae=x(()=>_.get(`MEDIO_PAGO`)),D=x(()=>_.get(`TIPO_ENTREGA`)),O=x(()=>!!u.pedido),A=de(je.base()),j=x(()=>({cliente_id:u.pedido?.cliente_id??null,canal_id:u.pedido?.canal_id??null,medio_pago_id:u.pedido?.medio_pago_id??null,fecha_entrega:u.pedido?.fecha_entrega?new Date(u.pedido.fecha_entrega):null,notas:u.pedido?.notas??``}));function M(){return{receta_id:null,cantidad:1}}let F=T([M()]),I=T(null),L=T(null),B=T(0),V=T(``),H=T(null),U=T(!1),W=T(0);h(s,e=>{if(!e)return;let t=u.pedido;F.value=t?.detalles?.length?t.detalles.map(e=>({receta_id:e.receta_id,cantidad:Number(e.cantidad)})):[M()],L.value=t?.tipo_entrega_id??null,B.value=Number(t?.costo_entrega)||0,V.value=t?.direccion_entrega??``,U.value=Number(t?.descuento)>0,W.value=Number(t?.descuento)||0,H.value=null,I.value=null});let G=x(()=>D.value.find(e=>e.id===L.value)?.codigo===`DESPACHO`),K=x(()=>U.value&&Number(W.value)||0),q=x(()=>G.value&&Number(B.value)||0),J=x(()=>G.value?V.value.trim():``);function Y(e){return e?y.clientes.find(t=>String(t.id)===String(e))?.direccion?.trim()??``:``}function ye(e){V.value=Y(e),H.value=null}function be(){F.value.push(M())}function xe(e){F.value.splice(e,1)}function X(e){let t=S.recetas.find(t=>String(t.id)===String(e));return t?Number(t.precio_venta):0}function Z(e){return!e.receta_id||!e.cantidad?0:X(e.receta_id)*Number(e.cantidad)}let Q=x(()=>F.value.reduce((e,t)=>e+Z(t),0)),Se=x(()=>Math.max(Q.value+q.value-K.value,0));function $(){s.value=!1}function Ce(){$(),p.push({name:`recetas`,query:{nuevo:`1`}})}function we(e){e?.aviso_stock&&w({header:`Revisa el stock`,message:e.aviso_stock})}async function Te({valid:e,values:t,reset:n}){let r=F.value.filter(e=>e.receta_id&&Number(e.cantidad)>0);if(I.value=r.length?null:`Agrega al menos una receta al pedido`,H.value=G.value&&!J.value?`Indica a dónde se despacha el pedido`:null,!e||!r.length||H.value)return;let i={cliente_id:t.cliente_id??null,canal_id:t.canal_id??null,medio_pago_id:t.medio_pago_id??null,fecha_entrega:t.fecha_entrega??null,tipo_entrega_id:L.value,costo_entrega:q.value,direccion_entrega:J.value||null,descuento:K.value,notas:t.notas||null,detalles:r.map(e=>({receta_id:e.receta_id,cantidad:Number(e.cantidad)}))};try{if(O.value){let e=await m.updatePedido(u.pedido.id,i);se.success(`Pedido actualizado correctamente.`),we(e)}else{let e=await m.createPedido(i);se.success(`Pedido registrado correctamente.`),we(e)}n(),$()}catch(e){ee(e,`No se pudo guardar el pedido.`)}}return(i,a)=>{let c=t,u=pe,f=De,p=he,h=te,g=e,_=r,x=re,w=ce;return b(),R(w,{visible:s.value,"onUpdate:visible":a[6]||=e=>s.value=e,modal:``,header:O.value?`Editar pedido`:`Nuevo pedido`,class:`w-[95vw] max-w-lg`,onHide:$},{default:N(()=>[k(o(fe),{resolver:o(A),initialValues:j.value,class:`flex flex-col gap-3`,onSubmit:Te},{default:N(e=>[l(`div`,Me,[a[7]||=l(`label`,{class:`text-sm font-medium`,for:`cliente_id`},`Cliente`,-1),k(c,{id:`cliente_id`,name:`cliente_id`,options:o(y).clientes,optionLabel:`nombre`,optionValue:`id`,placeholder:`Dejar vacío si es venta de mostrador`,loading:o(y).loading,filter:``,showClear:``,invalid:e.cliente_id?.invalid,fluid:``},null,8,[`options`,`loading`,`invalid`]),k(ne,null,{default:N(()=>[e.cliente_id?.invalid?(b(),R(u,{key:0,severity:`error`,variant:`simple`,size:`small`},{default:N(()=>[v(P(e.cliente_id.error?.message),1)]),_:2},1024)):C(``,!0)]),_:2},1024)]),l(`div`,Ne,[a[8]||=l(`label`,{class:`text-sm font-medium`},`Entrega`,-1),k(f,{modelValue:L.value,"onUpdate:modelValue":a[0]||=e=>L.value=e,options:D.value,optionLabel:`nombre`,optionValue:`id`,allowEmpty:!1,fluid:``,class:`rounded-3xl!`},null,8,[`modelValue`,`options`])]),G.value?(b(),d(`div`,Pe,[l(`div`,Fe,[a[9]||=l(`label`,{class:`text-sm font-medium`,for:`direccion_entrega`},`Dirección de entrega`,-1),k(p,{id:`direccion_entrega`,modelValue:V.value,"onUpdate:modelValue":[a[1]||=e=>V.value=e,a[2]||=e=>H.value=null],placeholder:`Calle, número, depto y comuna`,rows:`2`,invalid:!!H.value,fluid:``},null,8,[`modelValue`,`invalid`]),Y(e.cliente_id?.value)?(b(),R(h,{key:0,label:`Usar la dirección del cliente`,text:``,size:`small`,type:`button`,class:`w-fit`,onClick:t=>ye(e.cliente_id?.value)},null,8,[`onClick`])):C(``,!0),k(ne,null,{default:N(()=>[H.value?(b(),R(u,{key:0,severity:`error`,variant:`simple`,size:`small`},{default:N(()=>[v(P(H.value),1)]),_:1})):C(``,!0)]),_:1})]),l(`div`,Ie,[a[10]||=l(`label`,{class:`text-sm font-medium`,for:`costo_entrega`},`Costo del despacho`,-1),k(g,{id:`costo_entrega`,modelValue:B.value,"onUpdate:modelValue":a[3]||=e=>B.value=e,mode:`currency`,currency:`CLP`,locale:`es-CL`,min:0,fluid:``},null,8,[`modelValue`])])])):C(``,!0),l(`div`,Le,[l(`div`,Re,[a[11]||=l(`label`,{class:`text-sm font-medium`,for:`canal_id`},`Canal de venta`,-1),k(c,{id:`canal_id`,name:`canal_id`,options:E.value,optionLabel:`nombre`,optionValue:`id`,placeholder:`Ej: WhatsApp`,showClear:``,fluid:``},null,8,[`options`])]),l(`div`,ze,[a[12]||=l(`label`,{class:`text-sm font-medium`,for:`medio_pago_id`},`Medio de pago`,-1),k(c,{id:`medio_pago_id`,name:`medio_pago_id`,options:ae.value,optionLabel:`nombre`,optionValue:`id`,placeholder:`Ej: Efectivo`,showClear:``,fluid:``},null,8,[`options`])])]),l(`div`,Be,[a[13]||=l(`label`,{class:`text-sm font-medium`,for:`fecha_entrega`},`Fecha de entrega`,-1),k(_,{id:`fecha_entrega`,name:`fecha_entrega`,placeholder:`Para encargos`,dateFormat:`dd/mm/yy`,showIcon:``,fluid:``})]),l(`div`,Ve,[l(`div`,He,[k(x,{modelValue:U.value,"onUpdate:modelValue":a[4]||=e=>U.value=e,inputId:`aplica_descuento`},null,8,[`modelValue`]),a[14]||=l(`label`,{class:`text-sm font-medium`,for:`aplica_descuento`},`Aplicar descuento`,-1)]),U.value?(b(),R(g,{key:0,modelValue:W.value,"onUpdate:modelValue":a[5]||=e=>W.value=e,mode:`currency`,currency:`CLP`,locale:`es-CL`,min:0,"aria-label":`Descuento`,fluid:``},null,8,[`modelValue`])):C(``,!0)]),l(`div`,Ue,[a[15]||=l(`label`,{class:`text-sm font-medium`,for:`notas`},`Notas`,-1),k(p,{id:`notas`,name:`notas`,placeholder:`Ej: sin nueces, entregar en la tarde`,rows:`2`,fluid:``})]),l(`div`,We,[a[18]||=l(`label`,{class:`text-sm font-semibold text-tinta`},`Recetas del pedido`,-1),!o(S).loading&&!o(S).recetas.length?(b(),d(`div`,Ge,[k(o(n),{class:`text-tinta-tenue`,size:32}),a[16]||=l(`p`,{class:`text-sm text-tinta-suave`},`Todavía no hay recetas para vender`,-1),k(h,{label:`Crear una receta`,text:``,size:`small`,type:`button`,onClick:Ce})])):C(``,!0),(b(!0),d(le,null,ue(F.value,(e,t)=>(b(),d(`div`,{key:t,class:`flex flex-col gap-1`},[l(`div`,Ke,[k(c,{modelValue:e.receta_id,"onUpdate:modelValue":t=>e.receta_id=t,options:o(S).recetas,optionLabel:`nombre`,optionValue:`id`,placeholder:`Elige una receta`,loading:o(S).loading,filter:``,fluid:``},null,8,[`modelValue`,`onUpdate:modelValue`,`options`,`loading`]),k(g,{modelValue:e.cantidad,"onUpdate:modelValue":t=>e.cantidad=t,placeholder:`Cant.`,min:1,fluid:``},null,8,[`modelValue`,`onUpdate:modelValue`]),F.value.length>1?(b(),R(h,{key:0,severity:`danger`,variant:`text`,rounded:``,type:`button`,"aria-label":`Quitar receta ${t+1}`,onClick:e=>xe(t)},{default:N(()=>[k(o(ie),{size:16})]),_:1},8,[`aria-label`,`onClick`])):C(``,!0)]),e.receta_id?(b(),d(`p`,qe,[v(P(o(z)(X(e.receta_id)))+` c/u · `,1),l(`span`,Je,P(o(z)(Z(e))),1)])):C(``,!0)]))),128)),l(`button`,{type:`button`,class:`flex min-h-12 w-full items-center justify-center gap-2 rounded-2xl border border-dashed border-borde bg-tinta/5 text-sm font-medium text-tinta transition-colors hover:bg-tinta/10`,onClick:be},[k(o(oe),{size:16}),a[17]||=v(` Agregar receta `,-1)]),k(ne,null,{default:N(()=>[I.value?(b(),R(u,{key:0,severity:`error`,variant:`simple`,size:`small`},{default:N(()=>[v(P(I.value),1)]),_:1})):C(``,!0)]),_:1})]),l(`div`,Ye,[l(`div`,Xe,[a[19]||=l(`span`,null,`Subtotal`,-1),l(`span`,null,P(o(z)(Q.value)),1)]),q.value>0?(b(),d(`div`,Ze,[a[20]||=l(`span`,null,`Despacho`,-1),l(`span`,null,P(o(z)(q.value)),1)])):C(``,!0),K.value>0?(b(),d(`div`,Qe,[a[21]||=l(`span`,null,`Descuento`,-1),l(`span`,null,`-`+P(o(z)(K.value)),1)])):C(``,!0),l(`div`,$e,[a[22]||=l(`span`,null,`Total`,-1),l(`span`,null,P(o(z)(Se.value)),1)])]),l(`div`,et,[k(h,{label:`Cancelar`,severity:`secondary`,outlined:``,rounded:``,type:`button`,onClick:$}),k(h,{label:O.value?`Guardar cambios`:`Registrar pedido`,rounded:``,type:`submit`,loading:O.value?o(m).updating:o(m).creating},null,8,[`label`,`loading`])])]),_:1},8,[`resolver`,`initialValues`])]),_:1},8,[`visible`,`header`])}}};export{_e as a,ve as i,V as n,H as r,tt as t};