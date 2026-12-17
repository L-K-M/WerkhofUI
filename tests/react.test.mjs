import assert from 'node:assert/strict';
import {test} from 'node:test';
import {createElement as h, Fragment} from 'react';
import {renderToStaticMarkup as render} from 'react-dom/server';
import * as ui from '../dist/react/index.js';

test('action, busy and navigation semantics', () => {
  const busy = render(h(ui.Button, {loading:true}, 'Save'));
  assert.match(busy, /type="button"/);
  assert.match(busy, /aria-busy="true"/);
  assert.match(busy, /aria-disabled="true"/);
  assert.match(render(h(ui.Button, {type:'submit', disabled:true})), /disabled=""/);
  assert.match(render(h(ui.LinkButton, {href:'/download'}, 'Download')), /^<a href="\/download"/);
});
test('field label, ID, autocomplete and required state reach a native control', () => {
  const field = render(h(ui.Input, {label:'Name',name:'name',required:true,autoComplete:'name'}));
  const id = field.match(/for="([^"]+)"/)[1];
  assert.ok(field.includes('id="' + id + '"'));
  assert.match(field, /<input name="name".*required="".*autoComplete="name"/i);
  assert.match(render(h(ui.Select,{placeholder:'Pick one'},h(ui.Option,{value:'a'},'A'))),/disabled="" selected=""/);
});
test('tab links to its panel, other panels stay mounted and hidden', () => {
  const view = render(h(ui.TabGroup, {label:'Example'}, ...['One','Two'].flatMap(name =>
    [h(ui.Tab,{panel:name},name),h(ui.TabPanel,{name},name)])));
  assert.equal(view.match(/aria-selected="true"/g).length,1);
  assert.equal(view.match(/hidden=""/g).length,1);
  for (const [,id] of view.matchAll(/aria-(?:controls|labelledby)="([^"]+)"/g))
    assert.ok(view.includes('id="'+id+'"'));
});

test('fragments can group tab and panel pairs', () => {
  const view = render(h(ui.TabGroup, {}, h(Fragment, {},
    h(ui.Tab,{panel:'files'},'Files'),h(ui.TabPanel,{name:'files'},'Document'))));
  assert.match(view,/role="tab".*Files/);
  assert.match(view,/role="tabpanel".*Document/);
});
test('unstyled button keeps consumer data attributes', () => {
  assert.match(render(h(ui.Button, {styled:false, 'data-size':'icon'})),/data-size="icon"/);
});
