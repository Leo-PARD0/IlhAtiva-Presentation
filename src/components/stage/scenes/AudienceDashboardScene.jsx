import { actions } from "@/lib/presentationStore";
import {
  AUDIENCE_PERSONAS_SCENE,
  AUDIENCE_RESPONSE_VARIABLES,
  AUDIENCE_TOPICS,
  POLOS,
} from "@/utils/presentationData";
import { cardVariants, staggerContainer } from "@/utils/motion";
import { useStageAnimationsEnabled } from "@/components/stage/StageAnimationContext";
import { motion } from "framer-motion";
import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  LabelList,
  Pie,
  PieChart,
  PolarAngleAxis,
  PolarGrid,
  PolarRadiusAxis,
  Radar,
  RadarChart,
  RadialBar,
  RadialBarChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";

const COLORS = [
  POLOS.vitoria.color,
  POLOS.leo.color,
  "#F5B544",
  "#4F86C6",
  "#64748B",
];
const QUESTIONS_BY_VARIABLE = new Map(
  AUDIENCE_TOPICS.flatMap((topic) =>
    topic.questions.map((question) => [question.variable, question]),
  ),
);
const AGE_GROUPS = [
  ["q_1_1", "< 18"],
  ["q_1_2", "18–25"],
  ["q_1_3", "26–35"],
  ["q_1_4", "36–50"],
  ["q_1_5", "50+"],
];
const FREQUENCIES = [
  ["q_2_1", "Até 1x/semana"],
  ["q_2_2", "2–3x/semana"],
  ["q_2_3", "4x+/semana"],
];
const MODALITIES = [
  ["q_3_a", "Coletivos"],
  ["q_3_b", "Ao ar livre"],
  ["q_3_c", "Ambos"],
];
const PAINS = [
  ["q_4", "Perder viagem"],
  ["q_5", "Organizar grupo"],
  ["q_6", "Jogo cancelado"],
  ["q_7", "Sem companhia"],
];
const INFRASTRUCTURE = [
  ["q_8_a", "Encontrou defeito"],
  ["q_8_b", "Sabia o canal"],
];

function getRoomTotal(value) {
  if (value == null || value === "" || !Number.isFinite(Number(value))) return null;
  return Math.max(0, Math.floor(Number(value)));
}

function getResponseData(variable, label, index, audienceVariables, totalPeople) {
  const numericCount = Number(audienceVariables[variable]);
  const count = Number.isFinite(numericCount)
    ? Math.max(0, Math.floor(numericCount))
    : 0;
  const boundedCount =
    totalPeople == null ? count : Math.min(count, totalPeople);

  return {
    variable,
    label,
    question: QUESTIONS_BY_VARIABLE.get(variable)?.text ?? label,
    count: boundedCount,
    percentage:
      totalPeople == null
        ? null
        : totalPeople > 0
          ? Math.round((boundedCount / totalPeople) * 100)
          : 0,
    color: COLORS[index % COLORS.length],
  };
}

function RawDataTooltip({
  active,
  payload,
  totalPeople,
  valueIsPercentage = false,
}) {
  if (!active || !payload?.length) return null;

  const question = payload[0]?.payload?.question ?? payload[0]?.payload?.label;
  return (
    <div className="max-w-[19rem] rounded-xl border border-slate-200 bg-white px-3 py-2 shadow-xl">
      <p className="text-xs font-semibold leading-snug text-slate-700">{question}</p>
      <div className="mt-2 space-y-1">
        {payload.map((entry) => {
          const count = valueIsPercentage
            ? Number(entry.payload?.count) || 0
            : Number(entry.value) || 0;
          const percentage =
            totalPeople == null
              ? "—"
              : totalPeople > 0
                ? `${Math.round((count / totalPeople) * 100)}%`
                : "0%";
          const color = entry.color ?? entry.payload?.color ?? POLOS.vitoria.color;

          return (
            <p
              key={entry.dataKey}
              className="flex items-center justify-between gap-4 text-xs font-bold text-slate-900"
            >
              <span className="flex min-w-0 items-center gap-1.5">
                <span className="h-2 w-2 shrink-0 rounded-full" style={{ background: color }} />
                <span className="truncate">{entry.name ?? entry.payload?.label}</span>
              </span>
              <span className="shrink-0 tabular-nums">
                {count} · {percentage}
              </span>
            </p>
          );
        })}
      </div>
    </div>
  );
}

function DashboardCard({ title, note, children, className = "" }) {
  return (
    <motion.article
      variants={cardVariants}
      className={`flex min-h-0 flex-col overflow-hidden rounded-3xl border border-slate-200/90 bg-surface-base/90 p-5 shadow-[0_16px_40px_-12px_rgba(15,23,42,0.14)] backdrop-blur-md ${className}`}
    >
      <div className="mb-2 flex shrink-0 items-start justify-between gap-3">
        <div className="min-w-0">
          <h3 className="font-display text-lg font-extrabold leading-tight text-slate-900">
            {title}
          </h3>
          <p className="mt-0.5 truncate text-xs font-medium text-slate-600">{note}</p>
        </div>
        <span
          className="mt-1 h-2.5 w-2.5 shrink-0 rounded-full"
          style={{ background: POLOS.vitoria.color }}
        />
      </div>
      <div className="min-h-0 flex-1">{children}</div>
    </motion.article>
  );
}

function CountLegend({ data }) {
  return (
    <div className="grid grid-cols-2 gap-x-3 gap-y-1.5">
      {data.map((item) => (
        <div key={item.variable} className="flex min-w-0 items-center gap-1.5 text-xs">
          <span
            className="h-2 w-2 shrink-0 rounded-full"
            style={{ background: item.color }}
          />
          <span className="min-w-0 flex-1 truncate font-medium text-slate-700">
            {item.label}
          </span>
          <span className="shrink-0 font-bold tabular-nums text-slate-900">
            {item.count} · {item.percentage == null ? "—" : `${item.percentage}%`}
          </span>
        </div>
      ))}
    </div>
  );
}

export default function AudienceDashboardScene({
  audienceVariables = {},
}) {
  const animationsEnabled = useStageAnimationsEnabled();
  const totalPeople = getRoomTotal(audienceVariables.total_pessoas);
  const responseData = (items) =>
    items.map(([variable, label], index) =>
      getResponseData(variable, label, index, audienceVariables, totalPeople),
    );
  const ages = responseData(AGE_GROUPS);
  const frequencies = responseData(FREQUENCIES);
  const modalities = responseData(MODALITIES);
  const pains = responseData(PAINS).map((item) => ({
    ...item,
    remaining: Math.max((totalPeople ?? item.count) - item.count, 0),
  }));
  const infrastructure = responseData(INFRASTRUCTURE).map((item) => ({
    ...item,
    chartPercentage: item.percentage ?? 0,
  }));

  return (
    <div className="flex h-full flex-col px-12 pb-2">
      <div className="flex shrink-0 items-end justify-between gap-8">
        <div>
          <p className="inline-flex items-center gap-2 rounded bg-[#F5F4F0]/90 px-2 py-0.5 text-sm font-bold uppercase tracking-[0.12em] text-slate-900 backdrop-blur-sm [text-shadow:0_1px_2px_rgba(255,255,255,1)]">
            <span className="h-1.5 w-1.5 rounded-full" style={{ background: POLOS.vitoria.color }} />
            Ato 2 · dados brutos da plateia
          </p>
          <h2 className="mt-2 font-display text-[2.65rem] font-extrabold leading-none tracking-[-0.03em] drop-shadow-[0_1px_8px_rgba(255,255,255,0.95)]">
            Dados brutos da sala
          </h2>
        </div>
        <div className="flex shrink-0 items-center gap-4">
          <p className="rounded-full border border-slate-200/80 bg-surface-base/90 px-4 py-2 text-sm font-bold text-slate-800 shadow-xs backdrop-blur-sm">
            Base: {totalPeople == null ? "—" : totalPeople.toLocaleString("pt-BR")} pessoas
          </p>
          <button
            type="button"
            onClick={() => actions.setScene(AUDIENCE_PERSONAS_SCENE.id)}
            aria-label="Calcular personas e avançar para o próximo slide"
            className="inline-flex min-h-12 items-center gap-3 rounded-full bg-petrol px-6 text-sm font-extrabold lowercase tracking-wide text-white shadow-[0_10px_26px_-8px_rgba(12,33,39,0.55)] transition hover:-translate-y-0.5 hover:bg-[#173941] focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-victoria/50"
          >
            calcular personas --&gt;
          </button>
        </div>
      </div>

      <motion.div
        variants={staggerContainer(0.08)}
        initial="hidden"
        animate={animationsEnabled ? "show" : "hidden"}
        className="mt-4 grid min-h-0 flex-1 grid-cols-12 grid-rows-2 gap-4"
      >
        <DashboardCard
          title="Faixa etária"
          note="Participantes por grupo · respostas Sim"
          className="col-span-4"
        >
          <ResponsiveContainer width="100%" height="100%">
            <BarChart
              accessibilityLayer
              data={ages}
              layout="vertical"
              margin={{ top: 4, right: 34, bottom: 4, left: 0 }}
            >
              <CartesianGrid horizontal={false} stroke="#E2E8F0" />
              <XAxis
                type="number"
                domain={[0, Math.max(totalPeople ?? 0, 1)]}
                hide
              />
              <YAxis
                type="category"
                dataKey="label"
                width={64}
                tick={{ fill: "#475569", fontSize: 12, fontWeight: 600 }}
                axisLine={false}
                tickLine={false}
              />
              <Tooltip content={<RawDataTooltip totalPeople={totalPeople} />} />
              <Bar dataKey="count" name="Sim" radius={[0, 8, 8, 0]} maxBarSize={25}>
                {ages.map((item) => (
                  <Cell key={item.variable} fill={item.color} />
                ))}
                <LabelList
                  dataKey="percentage"
                  position="right"
                  formatter={(value) => (value == null ? "—" : `${value}%`)}
                  fill="#334155"
                  fontSize={11}
                  fontWeight={700}
                />
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </DashboardCard>

        <DashboardCard
          title="Frequência"
          note="Ritmo semanal declarado"
          className="col-span-3"
        >
          <div className="relative h-[61%] min-h-32">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart accessibilityLayer>
                <Pie
                  data={frequencies}
                  dataKey="count"
                  nameKey="label"
                  innerRadius="62%"
                  outerRadius="88%"
                  paddingAngle={3}
                  stroke="none"
                  isAnimationActive={animationsEnabled}
                >
                  {frequencies.map((item) => (
                    <Cell key={item.variable} fill={item.color} />
                  ))}
                </Pie>
                <Tooltip content={<RawDataTooltip totalPeople={totalPeople} />} />
              </PieChart>
            </ResponsiveContainer>
            <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center">
              <span className="font-display text-3xl font-extrabold tabular-nums text-slate-900">
                {totalPeople == null ? "—" : totalPeople.toLocaleString("pt-BR")}
              </span>
              <span className="text-[10px] font-bold uppercase tracking-[0.12em] text-slate-600">
                pessoas
              </span>
            </div>
          </div>
          <div className="mt-1 space-y-1">
            {frequencies.map((item) => (
              <div key={item.variable} className="flex items-center gap-2 text-xs">
                <span className="h-2 w-2 shrink-0 rounded-full" style={{ background: item.color }} />
                <span className="flex-1 truncate font-medium text-slate-700">{item.label}</span>
                <span className="font-bold tabular-nums text-slate-900">
                  {item.count} · {item.percentage == null ? "—" : `${item.percentage}%`}
                </span>
              </div>
            ))}
          </div>
        </DashboardCard>

        <DashboardCard
          title="Modalidade"
          note="Preferências esportivas · respostas Sim"
          className="col-span-5"
        >
          <div className="h-[78%] min-h-40">
            <ResponsiveContainer width="100%" height="100%">
              <RadarChart accessibilityLayer data={modalities} outerRadius="72%">
                <PolarGrid stroke="#CBD5E1" />
                <PolarAngleAxis
                  dataKey="label"
                  tick={{ fill: "#334155", fontSize: 12, fontWeight: 600 }}
                />
                <PolarRadiusAxis
                  angle={30}
                  domain={[0, Math.max(totalPeople ?? 0, 1)]}
                  tick={false}
                  axisLine={false}
                />
                <Tooltip content={<RawDataTooltip totalPeople={totalPeople} />} />
                <Radar
                  name="Sim"
                  dataKey="count"
                  stroke={POLOS.leo.color}
                  fill={POLOS.leo.color}
                  fillOpacity={0.42}
                  isAnimationActive={animationsEnabled}
                />
              </RadarChart>
            </ResponsiveContainer>
          </div>
          <CountLegend data={modalities} />
        </DashboardCard>

        <DashboardCard
          title="Dores da prática"
          note={
            totalPeople == null
              ? "Contagens de respostas Sim"
              : "Contagens Sim e demais pessoas · base da sala"
          }
          className="col-span-7"
        >
          <div className="h-[78%] min-h-40">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart
                accessibilityLayer
                data={pains}
                layout="vertical"
                margin={{ top: 4, right: 8, bottom: 4, left: 10 }}
              >
                <CartesianGrid horizontal={false} stroke="#E2E8F0" />
                <XAxis
                  type="number"
                  domain={[
                    0,
                    Math.max(
                      totalPeople ??
                        Math.max(...pains.map((item) => item.count)),
                      1,
                    ),
                  ]}
                  hide
                />
                <YAxis
                  type="category"
                  dataKey="label"
                  width={130}
                  tick={{ fill: "#475569", fontSize: 12, fontWeight: 600 }}
                  axisLine={false}
                  tickLine={false}
                />
                <Tooltip content={<RawDataTooltip totalPeople={totalPeople} />} />
                <Bar dataKey="count" name="Sim" stackId="room" fill={POLOS.vitoria.color} />
                <Bar
                  dataKey="remaining"
                  name="Demais da sala"
                  stackId="room"
                  fill="#CBD5E1"
                  radius={[0, 7, 7, 0]}
                />
              </BarChart>
            </ResponsiveContainer>
          </div>
          <div className="mt-1 flex items-center gap-5 text-xs font-semibold text-slate-700">
            <span className="inline-flex items-center gap-1.5">
              <span className="h-2 w-2 rounded-full" style={{ background: POLOS.vitoria.color }} />
              Sim
            </span>
            {totalPeople == null ? null : (
              <span className="inline-flex items-center gap-1.5">
                <span className="h-2 w-2 rounded-full bg-slate-300" />
                Demais da sala
              </span>
            )}
          </div>
        </DashboardCard>

        <DashboardCard
          title="Infraestrutura pública"
          note="Condição do espaço e conhecimento do canal"
          className="col-span-5"
        >
          <div className="h-[78%] min-h-40">
            <ResponsiveContainer width="100%" height="100%">
              <RadialBarChart
                accessibilityLayer
                data={infrastructure}
                innerRadius="24%"
                outerRadius="92%"
                startAngle={90}
                endAngle={-270}
                barSize={18}
              >
                <PolarAngleAxis
                  type="number"
                  domain={[0, 100]}
                  tick={false}
                  axisLine={false}
                />
                <RadialBar
                  dataKey="chartPercentage"
                  cornerRadius={10}
                  background={{ fill: "#E2E8F0" }}
                  isAnimationActive={animationsEnabled}
                >
                  {infrastructure.map((item) => (
                    <Cell key={item.variable} fill={item.color} />
                  ))}
                </RadialBar>
                <Tooltip
                  content={
                    <RawDataTooltip
                      totalPeople={totalPeople}
                      valueIsPercentage
                    />
                  }
                />
              </RadialBarChart>
            </ResponsiveContainer>
          </div>
          <CountLegend data={infrastructure} />
        </DashboardCard>
      </motion.div>

      <p className="mt-2 shrink-0 text-center text-xs font-semibold tracking-wide text-slate-700 [text-shadow:0_1px_8px_rgba(255,255,255,0.95)]">
        {AUDIENCE_RESPONSE_VARIABLES.length} variáveis · contagens de respostas Sim · percentuais sobre o total da sala
      </p>
    </div>
  );
}
