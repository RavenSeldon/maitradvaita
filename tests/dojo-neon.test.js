import test from 'node:test';
import assert from 'node:assert/strict';
import { NEON, PANEL_TRACES, makeNeonPanel } from '../src/app/dojo-neon.js';

test('static neon art uses bounded normalized geometry and defined palette',()=>{
  for(const points of PANEL_TRACES) {
    assert.ok(points.length>=2);
    for(const [x,y] of points)assert.ok(Number.isFinite(x)&&x>=0&&x<=1&&Number.isFinite(y)&&y>=0&&y<=1);
  }
  for(const color of Object.values(NEON))assert.match(color,/^#[0-9a-f]{6}$/i);
});
test('both original sign colourways generate one compact static texture each',()=>{
  let strokes=0, fills=0;
  const mockDocument={createElement(kind){
    assert.equal(kind,'canvas');
    return {getContext(type){
      assert.equal(type,'2d');
      return {fillRect(){fills++;},createLinearGradient(){return {addColorStop(){}};},
        beginPath(){},moveTo(x,y){assert.ok(x>=0&&x<=192&&y>=0&&y<=384);},
        lineTo(x,y){assert.ok(x>=0&&x<=192&&y>=0&&y<=384);},stroke(){strokes++;}};
    }};
  }};
  for(const accent of [NEON.magenta,NEON.cyan]){
    const panel=makeNeonPanel(mockDocument,accent,NEON.gold);
    assert.equal(panel.width,192);assert.equal(panel.height,384);
  }
  assert.equal(strokes,18);assert.equal(fills,18);
});
