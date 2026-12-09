import React, { useState } from 'react';

interface Props {
  onInteract: () => void;
}

type TensorRank = '0D' | '1D' | '2D' | '3D' | '4D' | '5D';

export const TensorExplorerSimulator: React.FC<Props> = ({ onInteract }) => {
  const [rank, setRank] = useState<TensorRank>('3D');
  const [channel, setChannel] = useState<'R' | 'G' | 'B'>('R');
  const [batchIdx, setBatchIdx] = useState(0);
  const [frameIdx, setFrameIdx] = useState(0);

  const infoMap: Record<
    TensorRank,
    { title: string; shape: string; example: string; total: string }
  > = {
    '0D': {
      title: 'Scalar (0D Tensor)',
      shape: '()',
      example: 'Temperature = 32°C or learning rate α = 0.01',
      total: '1 number',
    },
    '1D': {
      title: 'Vector (1D Tensor)',
      shape: '(3,)',
      example: 'One student’s marks: [85, 90, 78] (Math, Physics, CS)',
      total: '3 numbers',
    },
    '2D': {
      title: 'Matrix (2D Tensor)',
      shape: '(3 × 3)',
      example: 'Classroom dataset (3 students × 3 subjects) or grayscale image',
      total: '9 numbers',
    },
    '3D': {
      title: '3D Tensor (Color RGB Image)',
      shape: '(4 × 4 × 3)',
      example: 'Height × Width × 3 color channels (Red, Green, Blue)',
      total: '48 numbers',
    },
    '4D': {
      title: '4D Tensor (Batch of Color Images)',
      shape: '(4 × 4 × 4 × 3)',
      example: 'Batch Size (4 images) × Height × Width × 3 channels',
      total: '192 numbers',
    },
    '5D': {
      title: '5D Tensor (Batch of Videos)',
      shape: '(4 × 3 × 4 × 4 × 3)',
      example: 'Batch Size (4) × Frames (3) × Height × Width × 3 channels',
      total: '576 numbers',
    },
  };

  const curr = infoMap[rank];

  const rgbGrid = Array.from({ length: 4 }, (_, r) =>
    Array.from({ length: 4 }, (_, c) => {
      const seed = (r * 37 + c * 53 + batchIdx * 29 + frameIdx * 41) % 200;
      return {
        R: Math.min(255, 55 + seed),
        G: Math.min(255, 40 + ((seed * 2) % 190)),
        B: Math.min(255, 70 + ((seed * 3) % 180)),
      };
    })
  );

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap gap-1.5">
        {(['0D', '1D', '2D', '3D', '4D', '5D'] as TensorRank[]).map((r) => (
          <button
            key={r}
            onClick={() => {
              setRank(r);
              onInteract();
            }}
            className={`px-3.5 py-2 rounded-xl text-xs font-bold transition-all ${
              rank === r
                ? 'bg-blue-600 text-white shadow-sm'
                : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
            }`}
          >
            {r} Tensor
          </button>
        ))}
      </div>

      <div className="grid md:grid-cols-2 gap-4 items-center">
        <div className="p-4 rounded-xl bg-slate-50 border border-slate-200 space-y-3">
          <div>
            <p className="text-xs font-bold uppercase text-blue-600">
              Shape: <span className="math-formula">{curr.shape}</span> ({curr.total})
            </p>
            <h4 className="text-base font-bold text-slate-900 mt-0.5">{curr.title}</h4>
            <p className="text-xs text-slate-600 mt-1">{curr.example}</p>
          </div>

          {rank === '0D' && (
            <div className="h-24 flex items-center justify-center">
              <div className="h-16 w-16 rounded-2xl bg-blue-600 text-white font-bold math-formula flex items-center justify-center text-xl shadow">
                32
              </div>
            </div>
          )}

          {rank === '1D' && (
            <div className="flex gap-2 justify-center py-6">
              {[85, 90, 78].map((val, i) => (
                <div key={i} className="text-center">
                  <div className="h-12 w-14 rounded-xl bg-violet-600 text-white font-bold math-formula flex items-center justify-center shadow">
                    {val}
                  </div>
                  <span className="text-[10px] text-slate-500">idx [{i}]</span>
                </div>
              ))}
            </div>
          )}

          {rank === '2D' && (
            <div className="grid grid-cols-3 gap-1.5 max-w-[200px] mx-auto py-2 math-formula text-xs font-bold">
              {[
                [85, 90, 78],
                [72, 88, 91],
                [95, 84, 89],
              ].map((row, r) =>
                row.map((val, c) => (
                  <div
                    key={`${r}-${c}`}
                    className="h-11 rounded-lg bg-cyan-600 text-white flex items-center justify-center"
                  >
                    {val}
                  </div>
                ))
              )}
            </div>
          )}

          {(rank === '3D' || rank === '4D' || rank === '5D') && (
            <div className="space-y-3">
              <div className="flex flex-wrap gap-2 text-xs">
                {(rank === '4D' || rank === '5D') && (
                  <label className="flex items-center gap-1.5 bg-white px-2.5 py-1 rounded-lg border border-slate-200">
                    <span>Batch #{batchIdx}</span>
                    <input
                      type="range"
                      min={0}
                      max={3}
                      value={batchIdx}
                      onChange={(e) => {
                        setBatchIdx(Number(e.target.value));
                        onInteract();
                      }}
                      className="w-16 accent-blue-600"
                    />
                  </label>
                )}
                {rank === '5D' && (
                  <label className="flex items-center gap-1.5 bg-white px-2.5 py-1 rounded-lg border border-slate-200">
                    <span>Frame #{frameIdx}</span>
                    <input
                      type="range"
                      min={0}
                      max={2}
                      value={frameIdx}
                      onChange={(e) => {
                        setFrameIdx(Number(e.target.value));
                        onInteract();
                      }}
                      className="w-16 accent-violet-600"
                    />
                  </label>
                )}
                <div className="flex rounded-lg bg-white border border-slate-200 p-0.5">
                  {(['R', 'G', 'B'] as const).map((ch) => (
                    <button
                      key={ch}
                      onClick={() => {
                        setChannel(ch);
                        onInteract();
                      }}
                      className={`px-2 py-0.5 rounded font-bold ${
                        channel === ch
                          ? ch === 'R'
                            ? 'bg-rose-600 text-white'
                            : ch === 'G'
                            ? 'bg-emerald-600 text-white'
                            : 'bg-blue-600 text-white'
                          : 'text-slate-600'
                      }`}
                    >
                      {ch}
                    </button>
                  ))}
                </div>
              </div>

              <div className="grid grid-cols-4 gap-1 max-w-[200px] mx-auto">
                {rgbGrid.map((row, r) =>
                  row.map((px, c) => (
                    <div
                      key={`${r}-${c}`}
                      className="h-10 rounded text-[10px] font-bold math-formula flex items-center justify-center text-white shadow-inner"
                      style={{
                        backgroundColor:
                          channel === 'R'
                            ? `rgb(${px.R}, 30, 30)`
                            : channel === 'G'
                            ? `rgb(30, ${px.G}, 30)`
                            : `rgb(30, 30, ${px.B})`,
                      }}
                    >
                      {px[channel]}
                    </div>
                  ))
                )}
              </div>
            </div>
          )}
        </div>

        <div className="p-4 rounded-xl bg-white border border-slate-200 space-y-3 text-xs sm:text-sm">
          <p className="font-bold text-slate-900">How Tensor Dimensions Nest Together</p>
          <ul className="space-y-2 text-slate-600">
            <li>• <strong>0D Scalar:</strong> Single number.</li>
            <li>• <strong>1D Vector:</strong> Stack of Scalars (a line).</li>
            <li>• <strong>2D Matrix:</strong> Stack of Vectors (rows × cols).</li>
            <li>• <strong>3D Tensor:</strong> 3 Matrices stacked (Red, Green, Blue channels).</li>
            <li>• <strong>4D Tensor:</strong> Batch of 3D color images.</li>
            <li>• <strong>5D Tensor:</strong> Batch of image sequences (Videos = Frames of RGB images).</li>
          </ul>
        </div>
      </div>
    </div>
  );
};
