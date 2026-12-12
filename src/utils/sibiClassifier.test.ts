import test from 'node:test';
import assert from 'node:assert/strict';
import {
  SIBI_DICTIONARY,
  generateLandmarksForSign,
  extractHandFeatures,
  classifyFromFeatures,
  classifySibiLandmarks,
  appendSignToTranscript,
  PRACTICE_CHALLENGES,
  evaluatePracticeStep,
} from './sibiClassifier';

test('SIBI dictionary contains all 26 alphabet letters A-Z plus essential SIBI words', () => {
  const codes = new Set(SIBI_DICTIONARY.map((s) => s.code));
  for (let c = 65; c <= 90; c++) {
    const letter = String.fromCharCode(c);
    assert.equal(codes.has(letter), true, `Missing SIBI letter ${letter}`);
  }
  assert.equal(codes.has('HALO'), true);
  assert.equal(codes.has('CINTA'), true);
  assert.equal(codes.has('BAIK'), true);
  assert.equal(codes.has('TERIMA_KASIH'), true);
});

test('generateLandmarksForSign produces 21 normalized 3D hand joints within valid canvas coordinates', () => {
  for (const sign of SIBI_DICTIONARY) {
    const landmarks = generateLandmarksForSign(sign);
    assert.equal(landmarks.length, 21, `Expected 21 landmarks for ${sign.code}`);
    for (const pt of landmarks) {
      assert.equal(pt.x >= 0.05 && pt.x <= 0.95, true, `x out of bounds for ${sign.code}: ${pt.x}`);
      assert.equal(pt.y >= 0.05 && pt.y <= 0.95, true, `y out of bounds for ${sign.code}: ${pt.y}`);
    }
  }
});

test('extractHandFeatures and classifyFromFeatures distinguish key SIBI signs accurately', () => {
  const signB = SIBI_DICTIONARY.find((s) => s.code === 'B')!;
  const resB = classifyFromFeatures(signB.fingerProfile, {
    spreadFactor: signB.spreadFactor,
    wristTilt: signB.wristTilt,
  });
  assert.equal(resB.sign.code, 'B');
  assert.equal(resB.confidence >= 90, true);

  const signI = SIBI_DICTIONARY.find((s) => s.code === 'I')!;
  const resI = classifyFromFeatures(signI.fingerProfile, {
    spreadFactor: signI.spreadFactor,
    wristTilt: signI.wristTilt,
  });
  assert.equal(resI.sign.code, 'I');
  assert.equal(resI.confidence >= 90, true);

  const signL = SIBI_DICTIONARY.find((s) => s.code === 'L')!;
  const landmarksL = generateLandmarksForSign(signL);
  const resL = classifySibiLandmarks(landmarksL);
  assert.equal(resL.sign.code, 'L');
});

test('appendSignToTranscript formats single letters and full words cleanly', () => {
  const signS = SIBI_DICTIONARY.find((s) => s.code === 'S')!;
  const signA = SIBI_DICTIONARY.find((s) => s.code === 'A')!;
  const signHalo = SIBI_DICTIONARY.find((s) => s.code === 'HALO')!;

  let text = '';
  text = appendSignToTranscript(text, signS);
  text = appendSignToTranscript(text, signA);
  assert.equal(text, 'SA');

  text = appendSignToTranscript(text, signHalo);
  assert.equal(text, 'SA HALO ');
});

test('evaluatePracticeStep advances step index on matching sign and marks completion', () => {
  const challenge = PRACTICE_CHALLENGES[0]; // BISA: ['B', 'I', 'S', 'A']
  const step0Wrong = evaluatePracticeStep(challenge, 0, 'Z');
  assert.equal(step0Wrong.matched, false);
  assert.equal(step0Wrong.nextStepIndex, 0);

  const step0Right = evaluatePracticeStep(challenge, 0, 'B');
  assert.equal(step0Right.matched, true);
  assert.equal(step0Right.nextStepIndex, 1);
  assert.equal(step0Right.completed, false);

  const finalStep = evaluatePracticeStep(challenge, 3, 'A');
  assert.equal(finalStep.matched, true);
  assert.equal(finalStep.nextStepIndex, 4);
  assert.equal(finalStep.completed, true);
});
