import * as tf from "@tensorflow/tfjs";
export type Row = [string, number, number, ...number[]];
export type Score = {
  name: string;
  y: number;
  p: number;
  period: number;
  depth: number;
};
export async function train(data: Row[], progress: (v: number) => void) {
  await tf.setBackend("cpu");
  const train = data.filter((r) => r[1] !== 0),
    test = data.filter((r) => r[1] === 0);
  const features = (r: Row) =>
    r.slice(3).map((x) => Math.log1p(Math.max(0, +x)));
  const [x, z, y] = tf.tidy(() => {
    const a = tf.tensor2d(train.map(features)),
      b = tf.tensor2d(test.map(features));
    const { mean, variance } = tf.moments(a, 0);
    const scale = variance.sqrt().add(1e-6);
    return [
      a.sub(mean).div(scale),
      b.sub(mean).div(scale),
      tf.tensor2d(train.map((r) => [r[2]])),
    ];
  });
  const net = tf.sequential();
  net.add(
    tf.layers.dense({
      units: 16,
      inputShape: [7],
      activation: "relu",
      kernelInitializer: tf.initializers.glorotUniform({ seed: 17 }),
    }),
  );
  net.add(
    tf.layers.dense({
      units: 1,
      activation: "sigmoid",
      kernelInitializer: tf.initializers.glorotUniform({ seed: 31 }),
    }),
  );
  const optimizer = tf.train.adam(0.01);
  net.compile({ optimizer, loss: "binaryCrossentropy" });
  try {
    await net.fit(x, y, {
      epochs: 12,
      batchSize: 128,
      shuffle: false,
      callbacks: {
        onEpochEnd: async (e) => {
          progress(e + 1);
          await tf.nextFrame();
        },
      },
    });
    const values = tf.tidy(() =>
      Array.from((net.predict(z) as tf.Tensor).dataSync()),
    );
    return test
      .map((r, i) => ({
        name: r[0],
        y: r[2],
        p: values[i],
        period: r[3],
        depth: r[5],
      }))
      .sort((a, b) => b.p - a.p);
  } finally {
    tf.dispose([x, y, z]);
    net.dispose();
    optimizer.dispose();
  }
}
export function metrics(rows: Score[], cut: number) {
  const chosen = rows.filter((r) => r.p >= cut),
    hits = chosen.filter((r) => r.y),
    total = rows.filter((r) => r.y).length;
  return {
    chosen,
    hits: hits.length,
    total,
    precision: hits.length / (chosen.length || 1),
    recall: hits.length / (total || 1),
    base: total / (rows.length || 1),
  };
}
