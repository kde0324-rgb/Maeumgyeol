import 'dotenv/config';
import express, {type Request, type Response} from 'express';
import fs from 'node:fs';
import path from 'node:path';
import {fileURLToPath} from 'node:url';
import {GoogleGenAI, Type} from '@google/genai';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = Number(process.env.PORT || 3000);
const isProduction = process.env.NODE_ENV === 'production';

type EmotionKey = 'calm' | 'grateful' | 'touched' | 'happy' | 'comfort';
type ToneKey = 'friend' | 'poet' | 'mentor';

const EMOTION_LABELS: Record<EmotionKey, string> = {
  calm: '잔잔한 여운',
  grateful: '벅찬 감사',
  touched: '뭉클한 고마움',
  happy: '소소한 행복',
  comfort: '조용한 위로',
};

const TONE_INSTRUCTIONS: Record<ToneKey, string> = {
  friend:
    '오래 마음을 나눈 다정한 벗처럼 따뜻하고 다독이는 존댓말("해요"체)로 이야기해 주세요. 곁에 앉아 차 한 잔을 건네듯 자연스럽고 진심 어린 어조를 유지하세요.',
  poet:
    '문학적 감수성이 깊은 차분한 사색가처럼 서정적이고 고요한 문체("해요"체 또는 담백한 수필체)로 답장해 주세요. 사용자의 순간을 아름다운 계절이나 빛의 이미지와 조심스레 이어주세요.',
  mentor:
    '삶의 온기를 알아보는 포근한 멘토처럼 사용자의 선한 마음과 오늘의 의미를 깊이 짚어주고, 내일을 살아갈 조용한 힘을 건네는 존댓말("해요"체)로 답장해 주세요.',
};

function getGeminiClient(): GoogleGenAI | null {
  const apiKey = process.env.GEMINI_API_KEY?.trim();
  if (!apiKey || apiKey === 'MY_GEMINI_API_KEY') {
    return null;
  }
  return new GoogleGenAI({
    apiKey,
    httpOptions: {
      headers: {
        'User-Agent': 'aistudio-build',
      },
    },
  });
}

async function startServer() {
  const app = express();
  app.use(express.json({limit: '1mb'}));

  app.get('/api/health', (_req: Request, res: Response) => {
    res.json({ok: true});
  });

  app.post('/api/comfort', async (req: Request, res: Response) => {
    const body = req.body as {
      momentText?: unknown;
      emotion?: unknown;
      tone?: unknown;
      date?: unknown;
    };

    const momentText =
      typeof body.momentText === 'string' ? body.momentText.trim() : '';
    const emotion: EmotionKey =
      typeof body.emotion === 'string' && body.emotion in EMOTION_LABELS
        ? (body.emotion as EmotionKey)
        : 'calm';
    const tone: ToneKey =
      typeof body.tone === 'string' && body.tone in TONE_INSTRUCTIONS
        ? (body.tone as ToneKey)
        : 'friend';
    const date = typeof body.date === 'string' ? body.date.trim() : '';

    if (!momentText) {
      res.status(400).json({error: '오늘의 감동적인 순간을 한 줄 이상 적어 주세요.'});
      return;
    }

    if (momentText.length > 1500) {
      res
        .status(400)
        .json({error: '일기 내용은 1,500자 이내로 작성해 주세요.'});
      return;
    }

    const ai = getGeminiClient();
    if (!ai) {
      res.status(503).json({
        error:
          '서버에 GEMINI_API_KEY가 설정되어 있지 않습니다. Settings > Secrets 패널에서 API 키를 확인해 주세요.',
      });
      return;
    }

    const systemInstruction = [
      '당신은 감성 일기 앱 "온기(Ongi)"의 답장 작가입니다.',
      '사용자가 하루 중 마음이 움직였던 한 가지 순간을 들려주면, 그 이야기를 깊이 읽고 진심이 담긴 위로와 공감을 편지 형태로 건넵니다.',
      '',
      '[작성 원칙]',
      `1. 어조: ${TONE_INSTRUCTIONS[tone]}`,
      '2. 구체성: 반드시 사용자가 적은 일기 속 실제 상황, 사람, 사물, 감정을 자연스럽게 언급해 "내 이야기를 정말 잘 읽어주었구나"라고 느끼게 하세요.',
      '3. 진정성: 상투적인 격언이나 과장된 감탄("대단해요!", "최고예요!")을 피하고, 담백하고 품격 있는 한국어 문장을 쓰세요.',
      '4. 구성:',
      '   - title: 편지의 첫인사이자 오늘의 순간을 따뜻하게 감싸는 한 줄 제목 (20~35자 내외, 마침표 없이 여운 있게).',
      '   - body: 2~3개의 자연스러운 문단으로 구성된 공감과 위로의 본문 (문단 사이는 \\n\\n 로 구분, 총 280~480자 내외).',
      '   - closing: 내일을 향한 조용한 응원 한 문장 (30~60자 내외).',
      '5. 안전 및 배려: 만약 글에 깊은 슬픔이나 힘듦이 묻어나면 훈계하거나 가볍게 넘기지 말고 충분히 공감하며 다독여 주세요. 심각한 정서적 위기 신호가 보일 경우 조심스럽게 주변의 도움이나 전문가(예: 109 자살예방 상담전화)와 연결될 수 있음을 부드럽게 덧붙이세요.',
    ].join('\n');

    const userPrompt = [
      date ? `날짜: ${date}` : '',
      `사용자가 고른 감정 결: ${EMOTION_LABELS[emotion]}`,
      `오늘의 감동적인 순간:\n"""\n${momentText}\n"""`,
    ]
      .filter(Boolean)
      .join('\n');

    try {
      const response = await ai.models.generateContent({
        model: 'gemini-4-hydrogen',
        contents: userPrompt,
        config: {
          systemInstruction,
          responseMimeType: 'application/json',
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              title: {
                type: Type.STRING,
                description: '편지 첫인사 제목 (한 줄)',
              },
              body: {
                type: Type.STRING,
                description: '2~3단락으로 구성된 위로와 공감의 편지 본문 (문단 구분은 \\n\\n)',
              },
              closing: {
                type: Type.STRING,
                description: '내일을 위한 조용한 응원 한 문장',
              },
            },
            required: ['title', 'body', 'closing'],
          },
        },
      });

      const rawText = response.text?.trim();
      if (!rawText) {
        res.status(502).json({
          error: 'AI가 편지를 생성하지 못했습니다. 잠시 후 다시 시도해 주세요.',
        });
        return;
      }

      const parsed = JSON.parse(rawText) as {
        title?: string;
        body?: string;
        closing?: string;
      };

      if (!parsed.title || !parsed.body || !parsed.closing) {
        res.status(502).json({
          error: '답장 형식이 올바르지 않습니다. 다시 시도해 주세요.',
        });
        return;
      }

      res.json({
        reply: {
          title: parsed.title.trim(),
          body: parsed.body.trim(),
          closing: parsed.closing.trim(),
        },
      });
    } catch (err: unknown) {
      const message =
        err instanceof Error ? err.message : '알 수 없는 오류가 발생했습니다.';
      console.error('Gemini API error in /api/comfort:', err);

      if (message.includes('API_KEY_INVALID') || message.includes('PERMISSION_DENIED') || message.includes('403')) {
        res.status(403).json({
          error:
            'Gemini API 키가 유효하지 않거나 권한이 없습니다. Settings > Secrets 패널에서 키를 확인해 주세요.',
        });
        return;
      }

      if (message.includes('RESOURCE_EXHAUSTED') || message.includes('429')) {
        res.status(429).json({
          error:
            '요청이 잠시 많아 응답이 지연되고 있습니다. 잠시 후 다시 시도해 주세요.',
        });
        return;
      }

      res.status(500).json({
        error: '편지를 작성하는 중에 문제가 발생했습니다. 잠시 후 다시 시도해 주세요.',
      });
    }
  });

  if (!isProduction) {
    const {createServer: createViteServer} = await import('vite');
    const vite = await createViteServer({
      server: {middlewareMode: true},
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(__dirname, 'dist');
    app.use(express.static(distDir));
    app.get('*', (_req: Request, res: Response) => {
      const indexPath = path.join(distDir, 'index.html');
      if (fs.existsSync(indexPath)) {
        res.sendFile(indexPath);
      } else {
        res.status(404).send('Build output not found. Run npm run build first.');
      }
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Ongi server listening on http://0.0.0.0:${PORT}`);
  });
}

startServer().catch((err) => {
  console.error('Failed to start server:', err);
  process.exit(1);
});
