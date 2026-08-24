import{Bt as e,Ct as t,Et as n,Pt as r,Rt as i,T as a,Tt as o,k as s,y as c}from"./index-CO4Z3abw.js";var l={name:`Card`,extends:{name:`BaseCard`,extends:c,style:a.extend({name:`card`,style:`
    .p-card {
        display: block;
        background: dt('card.background');
        color: dt('card.color');
        box-shadow: dt('card.shadow');
        border-radius: dt('card.border.radius');
        display: flex;
        flex-direction: column;
    }

    .p-card-caption {
        display: flex;
        flex-direction: column;
        gap: dt('card.caption.gap');
    }

    .p-card-body {
        padding: dt('card.body.padding');
        display: flex;
        flex-direction: column;
        gap: dt('card.body.gap');
    }

    .p-card-title {
        font-size: dt('card.title.font.size');
        font-weight: dt('card.title.font.weight');
    }

    .p-card-subtitle {
        color: dt('card.subtitle.color');
        font-size: dt('card.subtitle.font.size');
        font-weight: dt('card.subtitle.font.weight');
    }
`,classes:{root:`p-card p-component`,header:`p-card-header`,body:`p-card-body`,caption:`p-card-caption`,title:`p-card-title`,subtitle:`p-card-subtitle`,content:`p-card-content`,footer:`p-card-footer`}}),provide:function(){return{$pcCard:this,$parentInstance:this}}},inheritAttrs:!1};function u(a,s,c,l,u,d){return i(),n(`div`,r({class:a.cx(`root`)},a.ptmi(`root`)),[a.$slots.header?(i(),n(`div`,r({key:0,class:a.cx(`header`)},a.ptm(`header`)),[e(a.$slots,`header`)],16)):o(``,!0),t(`div`,r({class:a.cx(`body`)},a.ptm(`body`)),[a.$slots.title||a.$slots.subtitle?(i(),n(`div`,r({key:0,class:a.cx(`caption`)},a.ptm(`caption`)),[a.$slots.title?(i(),n(`div`,r({key:0,class:a.cx(`title`)},a.ptm(`title`)),[e(a.$slots,`title`)],16)):o(``,!0),a.$slots.subtitle?(i(),n(`div`,r({key:1,class:a.cx(`subtitle`)},a.ptm(`subtitle`)),[e(a.$slots,`subtitle`)],16)):o(``,!0)],16)):o(``,!0),t(`div`,r({class:a.cx(`content`)},a.ptm(`content`)),[e(a.$slots,`content`)],16),a.$slots.footer?(i(),n(`div`,r({key:1,class:a.cx(`footer`)},a.ptm(`footer`)),[e(a.$slots,`footer`)],16)):o(``,!0)],16)],16)}l.render=u;var d=a.extend({name:`skeleton`,style:`
    .p-skeleton {
        display: block;
        overflow: hidden;
        background: dt('skeleton.background');
        border-radius: dt('skeleton.border.radius');
    }

    .p-skeleton::after {
        content: '';
        animation: p-skeleton-animation 1.2s infinite;
        height: 100%;
        left: 0;
        position: absolute;
        right: 0;
        top: 0;
        transform: translateX(-100%);
        z-index: 1;
        background: linear-gradient(90deg, rgba(255, 255, 255, 0), dt('skeleton.animation.background'), rgba(255, 255, 255, 0));
    }

    [dir='rtl'] .p-skeleton::after {
        animation-name: p-skeleton-animation-rtl;
    }

    .p-skeleton-circle {
        border-radius: 50%;
    }

    .p-skeleton-animation-none::after {
        animation: none;
    }

    @keyframes p-skeleton-animation {
        from {
            transform: translateX(-100%);
        }
        to {
            transform: translateX(100%);
        }
    }

    @keyframes p-skeleton-animation-rtl {
        from {
            transform: translateX(100%);
        }
        to {
            transform: translateX(-100%);
        }
    }
`,classes:{root:function(e){var t=e.props;return[`p-skeleton p-component`,{"p-skeleton-circle":t.shape===`circle`,"p-skeleton-animation-none":t.animation===`none`}]}},inlineStyles:{root:{position:`relative`}}}),f={name:`BaseSkeleton`,extends:c,props:{shape:{type:String,default:`rectangle`},size:{type:String,default:null},width:{type:String,default:`100%`},height:{type:String,default:`1rem`},borderRadius:{type:String,default:null},animation:{type:String,default:`wave`}},style:d,provide:function(){return{$pcSkeleton:this,$parentInstance:this}}};function p(e){"@babel/helpers - typeof";return p=typeof Symbol==`function`&&typeof Symbol.iterator==`symbol`?function(e){return typeof e}:function(e){return e&&typeof Symbol==`function`&&e.constructor===Symbol&&e!==Symbol.prototype?`symbol`:typeof e},p(e)}function m(e,t,n){return(t=h(t))in e?Object.defineProperty(e,t,{value:n,enumerable:!0,configurable:!0,writable:!0}):e[t]=n,e}function h(e){var t=g(e,`string`);return p(t)==`symbol`?t:t+``}function g(e,t){if(p(e)!=`object`||!e)return e;var n=e[Symbol.toPrimitive];if(n!==void 0){var r=n.call(e,t);if(p(r)!=`object`)return r;throw TypeError(`@@toPrimitive must return a primitive value.`)}return(t===`string`?String:Number)(e)}var _={name:`Skeleton`,extends:f,inheritAttrs:!1,computed:{containerStyle:function(){return this.size?{width:this.size,height:this.size,borderRadius:this.borderRadius}:{width:this.width,height:this.height,borderRadius:this.borderRadius}},dataP:function(){return s(m({},this.shape,this.shape))}}},v=[`data-p`];function y(e,t,a,o,s,c){return i(),n(`div`,r({class:e.cx(`root`),style:[e.sx(`root`),c.containerStyle],"aria-hidden":`true`},e.ptmi(`root`),{"data-p":c.dataP}),null,16,v)}_.render=y;export{l as n,_ as t};