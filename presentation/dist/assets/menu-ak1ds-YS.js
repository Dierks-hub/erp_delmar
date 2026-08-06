import{$ as e,A as t,B as n,C as r,M as i,N as a,O as o,P as s,_ as c,c as l,f as u,h as d,it as f,j as p,l as m,m as h,p as g,r as _,s as v,u as y,vt as b,xt as x,yt as ee,z as S}from"./runtime-core.esm-bundler-D1X9lPfS.js";import{d as te,p as C,u as ne}from"./base-cBp0EsKn.js";import{C as re,F as w,Q as T,R as E,S as D,U as ie,V as O,b as k,c as ae,d as oe,h as se,l as A,r as ce,st as le,ut as ue,v as j,y as M}from"./index-zMtNZqVR.js";var N={name:`ellipsis-v`,meta:{tags:[`ellipsis-v`,`more`,`options`,`menu`,`vertical`,`dots`]},svg:{xmlns:`http://www.w3.org/2000/svg`,width:20,height:20,viewBox:`0 0 20 20`,fill:`none`},nodes:[[`path`,{d:`M10 15.25C10.9642 15.25 11.75 16.0358 11.75 17C11.75 17.9642 10.9642 18.75 10 18.75C9.03579 18.75 8.25 17.9642 8.25 17C8.25 16.0358 9.03579 15.25 10 15.25ZM10 8.25C10.9642 8.25 11.75 9.03579 11.75 10C11.75 10.9642 10.9642 11.75 10 11.75C9.03579 11.75 8.25 10.9642 8.25 10C8.25 9.03579 9.03579 8.25 10 8.25ZM10 1.25C10.9642 1.25 11.75 2.03579 11.75 3C11.75 3.96421 10.9642 4.75 10 4.75C9.03579 4.75 8.25 3.96421 8.25 3C8.25 2.03579 9.03579 1.25 10 1.25Z`,fill:`currentColor`,key:`g5yz8h`}]]},P=d({name:`EllipsisV`,inheritAttrs:!1,__name:`ellipsis-v`,setup(e){let{Icon:t}=oe(N);return(e,n)=>(o(),l(f(t),ee(c(e.$attrs)),null,16))}}),F=se.extend({name:`menu`,style:`
    .p-menu {
        background: dt('menu.background');
        color: dt('menu.color');
        border: 1px solid dt('menu.border.color');
        border-radius: dt('menu.border.radius');
        min-width: 12.5rem;
    }

    .p-menu-list,
    .p-menu-submenu-list {
        margin: 0;
        padding: dt('menu.list.padding');
        outline: 0 none;
        list-style: none;
        display: flex;
        flex-direction: column;
        gap: dt('menu.list.gap');
    }

     .p-menu-submenu-list {
        padding-inline-start: 1rem;
        padding-inline-end: 0;
     }

    .p-menu-item-content {
        transition:
            background dt('menu.transition.duration'),
            color dt('menu.transition.duration');
        border-radius: dt('menu.item.border.radius');
        color: dt('menu.item.color');
        overflow: hidden;
    }

    .p-menu-item-link {
        cursor: pointer;
        display: flex;
        align-items: center;
        text-decoration: none;
        overflow: hidden;
        position: relative;
        color: inherit;
        padding: dt('menu.item.padding');
        gap: dt('menu.item.gap');
        user-select: none;
        outline: 0 none;
    }

    .p-menu-item-label {
        font-weight: dt('menu.item.label.font.weight');
        font-size: dt('menu.item.label.font.size');
    }

    .p-menu-item-icon {
        color: dt('menu.item.icon.color');
        font-size: dt('menu.item.icon.size');
        width: dt('menu.item.icon.size');
        height: dt('menu.item.icon.size');
    }

    .p-menu-item.p-focus > .p-menu-item-content {
        color: dt('menu.item.focus.color');
        background: dt('menu.item.focus.background');
    }

    .p-menu-item.p-focus > .p-menu-item-content .p-menu-item-icon {
        color: dt('menu.item.icon.focus.color');
    }

    .p-menu-item:not(.p-disabled) > .p-menu-item-content:hover {
        color: dt('menu.item.focus.color');
        background: dt('menu.item.focus.background');
    }

    .p-menu-item:not(.p-disabled) > .p-menu-item-content:hover .p-menu-item-icon {
        color: dt('menu.item.icon.focus.color');
    }

    .p-menu-overlay {
        box-shadow: dt('menu.shadow');
        will-change: transform;
    }

    .p-menu-submenu-label {
        background: dt('menu.submenu.label.background');
        padding: dt('menu.submenu.label.padding');
        color: dt('menu.submenu.label.color');
        font-weight: dt('menu.submenu.label.font.weight');
        font-size: dt('menu.submenu.label.font.size');
    }

    .p-menu-separator {
        border-block-start: 1px solid dt('menu.separator.border.color');
    }

    .p-menu-item-submenu-icon {
        margin-inline-start: auto;
        color: dt('menu.submenu.icon.color');
        font-size: dt('menu.submenu.icon.size');
        width: dt('menu.submenu.icon.size');
        height: dt('menu.submenu.icon.size');
        flex-shrink: 0;
        transition: transform 0.2s;
    }

    .p-menu-item-submenu-icon[data-expanded] {
        transform: rotate(180deg);
    }

    .p-menu-item:not(.p-disabled) > .p-menu-item-content:hover .p-menu-item-submenu-icon,
    .p-menu-item.p-focus > .p-menu-item-content .p-menu-item-submenu-icon {
        color: dt('menu.submenu.icon.focus.color');
    }
`,classes:{root:function(e){return[`p-menu p-component`,{"p-menu-overlay":e.props.popup}]},start:`p-menu-start`,list:`p-menu-list`,submenuLabel:`p-menu-submenu-label`,submenuList:`p-menu-submenu-list`,separator:`p-menu-separator`,end:`p-menu-end`,item:function(e){var t=e.instance;return[`p-menu-item`,{"p-menu-item-toggleable":t.toggleable,"p-focus":t.id===t.focusedOptionId,"p-disabled":t.disabled()}]},itemContent:`p-menu-item-content`,itemLink:`p-menu-item-link`,itemIcon:`p-menu-item-icon`,itemLabel:`p-menu-item-label`,itemSubmenuIcon:`p-menu-item-submenu-icon`}}),I={name:`BaseMenu`,extends:A,props:{popup:{type:Boolean,default:!1},model:{type:Array,default:null},expandedKeys:{type:Object,default:void 0},appendTo:{type:[String,Object],default:`body`},autoZIndex:{type:Boolean,default:!0},baseZIndex:{type:Number,default:0},tabindex:{type:Number,default:0},ariaLabel:{type:String,default:null},ariaLabelledby:{type:String,default:null}},style:F,provide:function(){return{$pcMenu:this,$parentInstance:this}}},L={name:`Menuitem`,hostName:`Menu`,extends:A,inheritAttrs:!1,emits:[`item-click`,`item-mousemove`],props:{item:null,templates:null,id:null,focusedOptionId:null,index:null,toggleable:{type:Boolean,default:!1},expanded:{type:Boolean,default:!1},depth:{type:Number,default:0}},inject:{$pcMenu:{default:null}},methods:{getPTOptions:function(e){return this.ptm(e,{context:{item:this.item,index:this.index,focused:this.isItemFocused(),disabled:this.disabled()}})},isItemFocused:function(){return this.focusedOptionId===this.id},onItemClick:function(e){if(!this.disabled()){if(this.toggleable){var t,n,r;e.preventDefault(),(t=this.$pcMenu)==null||t.setFocusedOptionId(this.id),(n=this.$pcMenu)==null||n.focusMenuList(),(r=this.$pcMenu)==null||r.toggleSubmenu(this.id);return}this.$emit(`item-click`,{originalEvent:e,item:this.item,id:this.id})}},onItemMouseMove:function(e){this.$emit(`item-mousemove`,{originalEvent:e,item:this.item,id:this.id})},onItemMousedown:function(e){this.toggleable&&e.preventDefault()},visible:function(){var e;return!!((e=this.$pcMenu)!=null&&e.visible(this.item))},disabled:function(){return this.$pcMenu?.disabled(this.item)},label:function(){return this.$pcMenu?.label(this.item)},getMenuItemProps:function(e){return{action:r({class:this.cx(`itemLink`),tabindex:`-1`},this.getPTOptions(`itemLink`)),icon:r({class:[this.cx(`itemIcon`),T(e.icon)?e.icon:void 0]},this.getPTOptions(`itemIcon`)),label:r({class:this.cx(`itemLabel`)},this.getPTOptions(`itemLabel`))}},resolveIcon:function(t){return T(t)?t:e(t)},isComponentIcon:function(e){return!!e&&!T(e)}},computed:{dataP:function(){return M({focus:this.isItemFocused(),disabled:this.disabled()})},ariaMeta:function(){var e;return((e=this.$pcMenu)==null||(e=e.ariaMetaMap)==null?void 0:e.get(this.item))||{}}},directives:{ripple:ae},components:{ChevronDownIcon:C}},R=[`id`,`aria-label`,`aria-disabled`,`aria-haspopup`,`aria-expanded`,`aria-level`,`aria-posinset`,`aria-setsize`,`data-focused`,`data-disabled`,`data-toggleable`,`data-depth`,`data-p`],z=[`data-p`],B=[`href`,`target`],V=[`data-p`],H=[`data-p`];function U(e,t,c,u,d,f){var h=i(`ChevronDownIcon`),g=a(`ripple`);return f.visible()?(o(),y(`li`,r({key:0,id:c.id,class:[e.cx(`item`),c.item.class],role:`menuitem`,style:c.item.style,"aria-label":f.label(),"aria-disabled":f.disabled(),"aria-haspopup":c.toggleable?`true`:void 0,"aria-expanded":c.toggleable?c.expanded:void 0,"aria-level":f.ariaMeta.level,"aria-posinset":f.ariaMeta.posinset,"aria-setsize":f.ariaMeta.setsize,"data-focused":f.isItemFocused(),"data-disabled":f.disabled()||!1,"data-toggleable":c.toggleable||void 0,"data-depth":c.toggleable?c.depth:void 0,"data-p":f.dataP,onClick:t[2]||=ue(function(e){return f.onItemClick(e)},[`self`]),onMousedown:t[3]||=function(e){return f.onItemMousedown(e)}},f.getPTOptions(`item`)),[v(`div`,r({class:e.cx(`itemContent`),onClick:t[0]||=function(e){return f.onItemClick(e)},onMousemove:t[1]||=function(e){return f.onItemMouseMove(e)},"data-p":f.dataP},f.getPTOptions(`itemContent`)),[c.templates.item?c.templates.item?(o(),l(s(c.templates.item),{key:1,item:c.item,label:f.label(),icon:c.item.icon?f.resolveIcon(c.item.icon):void 0,props:f.getMenuItemProps(c.item)},null,8,[`item`,`label`,`icon`,`props`])):m(``,!0):n((o(),y(`a`,r({key:0,href:c.item.url,class:e.cx(`itemLink`),target:c.item.target,tabindex:`-1`},f.getPTOptions(`itemLink`)),[c.templates.itemicon?(o(),l(s(c.templates.itemicon),{key:0,item:c.item,class:b(e.cx(`itemIcon`))},null,8,[`item`,`class`])):f.isComponentIcon(c.item.icon)?(o(),l(s(f.resolveIcon(c.item.icon)),r({key:1,class:e.cx(`itemIcon`),"data-p":f.dataP},f.getPTOptions(`itemIcon`)),null,16,[`class`,`data-p`])):c.item.icon?(o(),y(`span`,r({key:2,class:[e.cx(`itemIcon`),c.item.icon],"data-p":f.dataP},f.getPTOptions(`itemIcon`)),null,16,V)):m(``,!0),v(`span`,r({class:e.cx(`itemLabel`),"data-p":f.dataP},f.getPTOptions(`itemLabel`)),x(f.label()),17,H),c.toggleable?(o(),y(_,{key:3},[c.templates&&c.templates.submenuicon?(o(),l(s(c.templates.submenuicon),{key:0,item:c.item,class:b(e.cx(`itemSubmenuIcon`)),"data-expanded":c.expanded||void 0},null,8,[`item`,`class`,`data-expanded`])):(o(),l(h,r({key:1,class:e.cx(`itemSubmenuIcon`),"data-expanded":c.expanded||void 0},f.getPTOptions(`itemSubmenuIcon`)),null,16,[`class`,`data-expanded`]))],64)):m(``,!0)],16,B)),[[g]])],16,z),c.toggleable&&c.expanded?(o(),y(`ul`,r({key:0,class:e.cx(`submenuList`),role:`menu`},e.ptm(`submenuList`)),[p(e.$slots,`submenu`)],16)):m(``,!0)],16,R)):m(``,!0)}L.render=U;var W={name:`MenuSub`,hostName:`Menu`,extends:A,inheritAttrs:!1,emits:[`item-click`,`item-mousemove`],inject:{$pcMenu:{default:null}},props:{items:{type:Array,default:null},depth:{type:Number,default:0},parentId:{type:String,default:null},templates:{type:Object,default:null},focusedOptionId:{type:String,default:null}},methods:{itemId:function(e,t){return e?.key==null?`${this.parentId}_${t}`:String(e.key)},toggleable:function(e){var t;return!!((t=this.$pcMenu)!=null&&t.isItemToggleable(e,this.depth))},expanded:function(e,t){var n;return!this.toggleable(e)||!!((n=this.$pcMenu)!=null&&n.isSubmenuExpanded(this.itemId(e,t)))},label:function(e){return this.$pcMenu?.label(e)},visible:function(e){var t;return!!((t=this.$pcMenu)!=null&&t.visible(e))}},components:{Menuitem:L}},de=[`id`];function fe(e,n,a,c,d,f){var p=i(`MenuSub`,!0),b=i(`Menuitem`);return o(!0),y(_,null,t(a.items,function(t,i){return o(),y(_,{key:f.itemId(t,i)},[t.separator&&f.visible(t)?(o(),y(`li`,r({key:0,class:[e.cx(`separator`),t.class],style:t.style,role:`separator`},{ref_for:!0},e.ptm(`separator`)),null,16)):t.items&&f.visible(t)&&!f.toggleable(t)?(o(),y(_,{key:1},[v(`li`,r({id:f.itemId(t,i),class:[e.cx(`submenuLabel`),t.class],role:`none`},{ref_for:!0},e.ptm(`submenuLabel`)),[a.templates&&a.templates.submenulabel?(o(),l(s(a.templates.submenulabel),{key:0,item:t},null,8,[`item`])):(o(),y(_,{key:1},[g(x(f.label(t)),1)],64))],16,de),h(p,{items:t.items,depth:a.depth+1,parentId:f.itemId(t,i),templates:a.templates,focusedOptionId:a.focusedOptionId,unstyled:e.unstyled,onItemClick:n[0]||=function(t){return e.$emit(`item-click`,t)},onItemMousemove:n[1]||=function(t){return e.$emit(`item-mousemove`,t)},pt:e.pt},null,8,[`items`,`depth`,`parentId`,`templates`,`focusedOptionId`,`unstyled`,`pt`])],64)):f.visible(t)&&!t.separator?(o(),l(b,{key:2,id:f.itemId(t,i),item:t,index:i,templates:a.templates,focusedOptionId:a.focusedOptionId,toggleable:!!t.items&&f.toggleable(t),expanded:f.expanded(t,i),depth:a.depth,unstyled:e.unstyled,onItemClick:n[4]||=function(t){return e.$emit(`item-click`,t)},onItemMousemove:n[5]||=function(t){return e.$emit(`item-mousemove`,t)},pt:e.pt},u({_:2},[t.items&&f.toggleable(t)?{name:`submenu`,fn:S(function(){return[h(p,{items:t.items,depth:a.depth+1,parentId:f.itemId(t,i),templates:a.templates,focusedOptionId:a.focusedOptionId,unstyled:e.unstyled,onItemClick:n[2]||=function(t){return e.$emit(`item-click`,t)},onItemMousemove:n[3]||=function(t){return e.$emit(`item-mousemove`,t)},pt:e.pt},null,8,[`items`,`depth`,`parentId`,`templates`,`focusedOptionId`,`unstyled`,`pt`])]}),key:`0`}:void 0]),1032,[`id`,`item`,`index`,`templates`,`focusedOptionId`,`toggleable`,`expanded`,`depth`,`unstyled`,`pt`])):m(``,!0)],64)}),128)}W.render=fe;function G(e){"@babel/helpers - typeof";return G=typeof Symbol==`function`&&typeof Symbol.iterator==`symbol`?function(e){return typeof e}:function(e){return e&&typeof Symbol==`function`&&e.constructor===Symbol&&e!==Symbol.prototype?`symbol`:typeof e},G(e)}function K(e,t){var n=Object.keys(e);if(Object.getOwnPropertySymbols){var r=Object.getOwnPropertySymbols(e);t&&(r=r.filter(function(t){return Object.getOwnPropertyDescriptor(e,t).enumerable})),n.push.apply(n,r)}return n}function q(e){for(var t=1;t<arguments.length;t++){var n=arguments[t]==null?{}:arguments[t];t%2?K(Object(n),!0).forEach(function(t){J(e,t,n[t])}):Object.getOwnPropertyDescriptors?Object.defineProperties(e,Object.getOwnPropertyDescriptors(n)):K(Object(n)).forEach(function(t){Object.defineProperty(e,t,Object.getOwnPropertyDescriptor(n,t))})}return e}function J(e,t,n){return(t=pe(t))in e?Object.defineProperty(e,t,{value:n,enumerable:!0,configurable:!0,writable:!0}):e[t]=n,e}function pe(e){var t=me(e,`string`);return G(t)==`symbol`?t:t+``}function me(e,t){if(G(e)!=`object`||!e)return e;var n=e[Symbol.toPrimitive];if(n!==void 0){var r=n.call(e,t);if(G(r)!=`object`)return r;throw TypeError(`@@toPrimitive must return a primitive value.`)}return(t===`string`?String:Number)(e)}function Y(e){return _e(e)||X(e)||ge(e)||he()}function he(){throw TypeError(`Invalid attempt to spread non-iterable instance.
In order to be iterable, non-array objects must have a [Symbol.iterator]() method.`)}function ge(e,t){if(e){if(typeof e==`string`)return Z(e,t);var n={}.toString.call(e).slice(8,-1);return n===`Object`&&e.constructor&&(n=e.constructor.name),n===`Map`||n===`Set`?Array.from(e):n===`Arguments`||/^(?:Ui|I)nt(?:8|16|32)(?:Clamped)?Array$/.test(n)?Z(e,t):void 0}}function X(e){if(typeof Symbol<`u`&&e[Symbol.iterator]!=null||e[`@@iterator`]!=null)return Array.from(e)}function _e(e){if(Array.isArray(e))return Z(e)}function Z(e,t){(t==null||t>e.length)&&(t=e.length);for(var n=0,r=Array(t);n<t;n++)r[n]=e[n];return r}var Q=`[data-pc-section="item"][data-disabled="false"]`,$={name:`Menu`,extends:I,inheritAttrs:!1,emits:[`show`,`hide`,`focus`,`blur`,`update:expandedKeys`],data:function(){return{overlayVisible:!1,focused:!1,focusedOptionId:null,d_expandedKeys:{}}},target:null,outsideClickListener:null,scrollHandler:null,resizeListener:null,container:null,list:null,mounted:function(){this.popup||(this.bindResizeListener(),this.bindOutsideClickListener())},beforeUnmount:function(){this.unbindResizeListener(),this.unbindOutsideClickListener(),this.scrollHandler&&=(this.scrollHandler.destroy(),null),this.target=null,this.container&&this.autoZIndex&&j.clear(this.container),this.container=null},methods:{itemClick:function(e){var t=e.item;this.disabled(t)||(t.command&&t.command(e),this.overlayVisible&&this.hide(),!this.popup&&this.focusedOptionId!==e.id&&this.setFocusedOptionId(e.id))},itemMouseMove:function(e){this.focused&&this.setFocusedOptionId(e.id)},setFocusedOptionId:function(e){this.focusedOptionId=e},focusMenuList:function(){this.list&&D(this.list)},onListFocus:function(e){this.focused=!0,!this.popup&&!this.focusedOptionId&&this.changeFocusedOptionIndex(0),this.$emit(`focus`,e)},onListBlur:function(e){this.focused=!1,this.setFocusedOptionId(null),this.$emit(`blur`,e)},onListKeyDown:function(e){switch(e.code){case`ArrowDown`:this.onArrowDownKey(e);break;case`ArrowUp`:this.onArrowUpKey(e);break;case`Home`:this.onHomeKey(e);break;case`End`:this.onEndKey(e);break;case`Enter`:case`NumpadEnter`:this.onEnterKey(e);break;case`Space`:this.onSpaceKey(e);break;case`Escape`:this.popup&&(D(this.target),this.hide());break;case`Tab`:this.overlayVisible&&this.hide();break}},onArrowDownKey:function(e){var t=this.findNextOptionIndex(this.focusedOptionId);this.changeFocusedOptionIndex(t),e.preventDefault()},onArrowUpKey:function(e){if(e.altKey&&this.popup)D(this.target),this.hide(),e.preventDefault();else{var t=this.findPrevOptionIndex(this.focusedOptionId);this.changeFocusedOptionIndex(t),e.preventDefault()}},onHomeKey:function(e){this.changeFocusedOptionIndex(0),e.preventDefault()},onEndKey:function(e){this.changeFocusedOptionIndex(O(this.container,Q).length-1),e.preventDefault()},onEnterKey:function(e){e.preventDefault();var t=w(this.list,`[id="${this.focusedOptionId}"]`);if(t){if(t.getAttribute(`data-toggleable`)===`true`){(w(t,`[data-pc-section="itemcontent"]`)||t).click();return}var n=w(t,`a[data-pc-section="itemlink"]`);this.popup&&D(this.target),(n||t).click()}},onSpaceKey:function(e){this.onEnterKey(e)},findNextOptionIndex:function(e){var t=Y(O(this.container,Q)).findIndex(function(t){return t.id===e});return t>-1?t+1:0},findPrevOptionIndex:function(e){var t=Y(O(this.container,Q)).findIndex(function(t){return t.id===e});return t>-1?t-1:0},changeFocusedOptionIndex:function(e){var t=O(this.container,Q),n=e>=t.length?t.length-1:e<0?0:e;n>-1&&this.setFocusedOptionId(t[n].getAttribute(`id`))},toggle:function(e,t){this.overlayVisible?this.hide():this.show(e,t)},show:function(e,t){this.overlayVisible=!0,this.target=t??e.currentTarget},hide:function(){this.overlayVisible=!1,this.target=null},onEnter:function(e){re(e,{position:`absolute`,top:`0`}),this.alignOverlay(),this.bindOutsideClickListener(),this.bindResizeListener(),this.bindScrollListener(),this.autoZIndex&&j.set(`menu`,e,this.baseZIndex||this.$primevue.config.zIndex.menu),this.popup&&this.focusMenuList(),this.$emit(`show`)},onLeave:function(){this.unbindOutsideClickListener(),this.unbindResizeListener(),this.unbindScrollListener(),this.$emit(`hide`)},onAfterLeave:function(e){this.autoZIndex&&j.clear(e)},alignOverlay:function(){ie(this.container,this.target),k(this.target)>k(this.container)&&(this.container.style.minWidth=k(this.target)+`px`)},bindOutsideClickListener:function(){var e=this;this.outsideClickListener||(this.outsideClickListener=function(t){var n=e.container&&!e.container.contains(t.target),r=!(e.target&&(e.target===t.target||e.target.contains(t.target)));e.overlayVisible&&n&&r?e.hide():!e.popup&&n&&r&&e.setFocusedOptionId(null)},document.addEventListener(`click`,this.outsideClickListener,!0))},unbindOutsideClickListener:function(){this.outsideClickListener&&=(document.removeEventListener(`click`,this.outsideClickListener,!0),null)},bindScrollListener:function(){var e=this;this.scrollHandler||=new te(this.target,function(){e.overlayVisible&&e.hide()}),this.scrollHandler.bindScrollListener()},unbindScrollListener:function(){this.scrollHandler&&this.scrollHandler.unbindScrollListener()},bindResizeListener:function(){var e=this;this.resizeListener||(this.resizeListener=function(){e.overlayVisible&&!E()&&e.hide()},window.addEventListener(`resize`,this.resizeListener))},unbindResizeListener:function(){this.resizeListener&&=(window.removeEventListener(`resize`,this.resizeListener),null)},visible:function(e){return typeof e?.visible==`function`?e.visible():e?.visible!==!1},disabled:function(e){return typeof e?.disabled==`function`?e.disabled():e?.disabled},label:function(e){return typeof e?.label==`function`?e.label():e?.label},isItemToggleable:function(e,t){return e?.toggleable===void 0?t>0:e.toggleable},isSubmenuExpanded:function(e){var t;return!!((t=this.currentExpandedKeys)!=null&&t[e])},toggleSubmenu:function(e){var t=q(q({},this.currentExpandedKeys||{}),{},J({},e,!this.isSubmenuExpanded(e)));this.expandedKeys===void 0?this.d_expandedKeys=t:this.$emit(`update:expandedKeys`,t)},onOverlayClick:function(e){ne.emit(`overlay-click`,{originalEvent:e,target:this.target})},containerRef:function(e){this.container=e},listRef:function(e){this.list=e}},computed:{dataP:function(){return M({popup:this.popup})},currentExpandedKeys:function(){return this.expandedKeys===void 0?this.d_expandedKeys:this.expandedKeys},ariaMetaMap:function(){var e=this,t=new Map,n=function(t,r){var i=[];return(t||[]).forEach(function(t){!e.visible(t)||t.separator||(t.items&&!e.isItemToggleable(t,r)?i.push.apply(i,Y(n(t.items,r+1))):i.push(t))}),i},r=function(e,i,a){var o=n(e,a);o.forEach(function(e,n){t.set(e,{level:i,posinset:n+1,setsize:o.length}),e.items&&r(e.items,i+1,a+1)})};return r(this.model||[],1,0),t}},components:{MenuSub:W,Portal:ce}},ve=[`id`,`data-p`],ye=[`id`,`tabindex`,`aria-activedescendant`,`aria-label`,`aria-labelledby`];function be(e,t,n,a,s,c){var u=i(`MenuSub`),d=i(`Portal`);return o(),l(d,{appendTo:e.appendTo,disabled:!e.popup},{default:S(function(){return[h(le,r({name:`p-anchored-overlay`,onEnter:c.onEnter,onLeave:c.onLeave,onAfterLeave:c.onAfterLeave},e.ptm(`transition`)),{default:S(function(){return[!e.popup||s.overlayVisible?(o(),y(`div`,r({key:0,ref:c.containerRef,id:e.$id,class:e.cx(`root`),onClick:t[3]||=function(){return c.onOverlayClick&&c.onOverlayClick.apply(c,arguments)},"data-p":c.dataP},e.ptmi(`root`)),[e.$slots.start?(o(),y(`div`,r({key:0,class:e.cx(`start`)},e.ptm(`start`)),[p(e.$slots,`start`)],16)):m(``,!0),v(`ul`,r({ref:c.listRef,id:e.$id+`_list`,class:e.cx(`list`),role:`menu`,tabindex:e.tabindex,"aria-activedescendant":s.focused?s.focusedOptionId:void 0,"aria-label":e.ariaLabel,"aria-labelledby":e.ariaLabelledby,onFocus:t[0]||=function(){return c.onListFocus&&c.onListFocus.apply(c,arguments)},onBlur:t[1]||=function(){return c.onListBlur&&c.onListBlur.apply(c,arguments)},onKeydown:t[2]||=function(){return c.onListKeyDown&&c.onListKeyDown.apply(c,arguments)}},e.ptm(`list`)),[h(u,{items:e.model,depth:0,parentId:e.$id,templates:e.$slots,focusedOptionId:s.focusedOptionId,unstyled:e.unstyled,onItemClick:c.itemClick,onItemMousemove:c.itemMouseMove,pt:e.pt},null,8,[`items`,`parentId`,`templates`,`focusedOptionId`,`unstyled`,`onItemClick`,`onItemMousemove`,`pt`])],16,ye),e.$slots.end?(o(),y(`div`,r({key:1,class:e.cx(`end`)},e.ptm(`end`)),[p(e.$slots,`end`)],16)):m(``,!0)],16,ve)):m(``,!0)]}),_:3},16,[`onEnter`,`onLeave`,`onAfterLeave`])]}),_:3},8,[`appendTo`,`disabled`])}$.render=be;export{P as n,$ as t};