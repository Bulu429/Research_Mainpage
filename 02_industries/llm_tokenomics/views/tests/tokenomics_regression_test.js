const fs = require('fs');
const path = require('path');
const vm = require('vm');
const assert = require('assert');

const root = path.resolve(__dirname, '..');

class Element {
  constructor(id, value = '') {
    this.id = id;
    this.value = value || '';
    this.textContent = '';
    this.innerHTML = '';
    this.style = { display: '', color: '', width: '' };
    this.className = '';
    this.classList = {
      classes: new Set(),
      add: c => this.classList.classes.add(c),
      remove: c => this.classList.classes.delete(c),
      contains: c => this.classList.classes.has(c),
      toggle: (c, add) => add ? this.classList.classes.add(c) : this.classList.classes.delete(c),
    };
  }
}

function createHarness(file) {
  const html = fs.readFileSync(path.join(root, file), 'utf8');
  const elements = new Map();
  for (const match of html.matchAll(/id="([^"]+)"(?:[^>]*value="([^"]*)")?/g)) {
    const [, id, value] = match;
    if (!elements.has(id)) elements.set(id, new Element(id, value));
  }
  if (elements.has('btn-selfbuild')) elements.get('btn-selfbuild').classList.add('active-self');

  const document = {
    getElementById(id) {
      if (!elements.has(id)) elements.set(id, new Element(id));
      return elements.get(id);
    },
    querySelectorAll() {
      return [];
    },
  };

  const context = {
    document,
    console,
    Date,
    Math,
    parseFloat,
    parseInt,
    isFinite,
    isNaN,
    Infinity,
  };
  vm.createContext(context);
  const script = html.match(/<script[^>]*>([\s\S]*?)<\/script>/i)[1];
  vm.runInContext(script, context, { filename: file });

  return {
    context,
    elements,
    value(id) {
      return elements.get(id)?.value;
    },
    text(id) {
      return elements.get(id)?.textContent;
    },
    setValue(id, value) {
      elements.get(id).value = String(value);
    },
  };
}

function testH200Fp8UsesBenchmarkSustainedRate() {
  const h = createHarness('tokenomics_calculator.html');
  h.elements.get('sel-gpu').value = 'H200 SXM';
  h.context.onGpuChange();
  h.setValue('in-prec', 1);
  h.context.updateTflops();
  assert.strictEqual(Number(h.value('in-tflops')), 1979);
}

function testZeroUtilizationInvalidatesRevenueBacksolve() {
  const h = createHarness('tokenomics_calculator.html');
  h.setValue('in-util', 0);
  h.context.calc();
  assert.strictEqual(h.text('rv-gpus'), '—');
  assert.match(h.text('rv-vs-current'), /有效运行时间|利用率|无法计算/);
}

function testZeroDepreciationInvalidatesRevenueBacksolve() {
  const h = createHarness('tokenomics_calculator.html');
  h.setValue('in-depr', 0);
  h.context.calc();
  assert.strictEqual(h.text('rv-gpus'), '—');
  assert.match(h.text('rv-vs-current'), /TCO|折旧|无法计算|参数配置/);
}

function testQwen35DoesNotUsePreciseKvWithoutShape() {
  const h = createHarness('tokenomics_calculator.html');
  h.elements.get('sel-model').value = 'Qwen3.5 397B';
  h.context.onModelChange();
  assert.strictEqual(Number(h.value('in-kvmode')), 0);
}

function testResearchPresetUsesConservativeDefaults() {
  const h = createHarness('tokenomics_calculator.html');
  h.context.applyPreset('research');
  assert.strictEqual(h.value('in-batch'), '25');
  assert.strictEqual(h.value('in-mbu'), '40');
  assert.strictEqual(h.value('in-mfu'), '35');
  assert.strictEqual(h.value('in-util'), '75');
  assert.strictEqual(h.value('in-capex-mult'), '2.8');
}

function testBenchmarkPresetUsesHighThroughputDefaults() {
  const h = createHarness('tokenomics_calculator.html');
  h.context.applyPreset('benchmark');
  assert.strictEqual(h.value('in-batch'), '128');
  assert.strictEqual(h.value('in-mbu'), '65');
  assert.strictEqual(h.value('in-mfu'), '40');
  assert.strictEqual(h.value('in-util'), '85');
  assert.strictEqual(h.value('in-capex-mult'), '2.8');
}

function testServingPresetUsesLatencyConstrainedDefaults() {
  const h = createHarness('tokenomics_calculator.html');
  h.context.applyPreset('serving');
  assert.strictEqual(h.value('in-batch'), '16');
  assert.strictEqual(h.value('in-mbu'), '32');
  assert.strictEqual(h.value('in-mfu'), '30');
  assert.strictEqual(h.value('in-util'), '65');
  assert.strictEqual(h.value('in-capex-mult'), '3.2');
}

function testHtmlEntrypointsStayInSync() {
  const index = fs.readFileSync(path.join(root, 'index.html'), 'utf8');
  const calculator = fs.readFileSync(path.join(root, 'tokenomics_calculator.html'), 'utf8');
  assert.strictEqual(index, calculator);
}

const tests = [
  testH200Fp8UsesBenchmarkSustainedRate,
  testZeroUtilizationInvalidatesRevenueBacksolve,
  testZeroDepreciationInvalidatesRevenueBacksolve,
  testQwen35DoesNotUsePreciseKvWithoutShape,
  testResearchPresetUsesConservativeDefaults,
  testBenchmarkPresetUsesHighThroughputDefaults,
  testServingPresetUsesLatencyConstrainedDefaults,
  testHtmlEntrypointsStayInSync,
];

let failed = 0;
for (const test of tests) {
  try {
    test();
    console.log(`PASS ${test.name}`);
  } catch (error) {
    failed += 1;
    console.error(`FAIL ${test.name}`);
    console.error(error.message);
  }
}

if (failed) process.exit(1);
