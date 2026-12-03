(function () {
  'use strict';

  window.PulseFit = window.PulseFit || {};
  var Storage = window.PulseFitStorage || {};

  var SUPPORTED_LANGS = ['es', 'en', 'pt', 'fr', 'it', 'de', 'ru', 'ja'];
  var LOCALE = { es: 'es-ES', en: 'en-US', pt: 'pt-BR', fr: 'fr-FR', it: 'it-IT', de: 'de-DE', ru: 'ru-RU', ja: 'ja-JP' };
  var curLang = 'es';
  var I18N = window.PULSEFIT_I18N || {};
  /* Etapa 3: topes de renderizado para mantener 60 fps en móvil. */
  var HIST_LIMIT = 50, EX_HIST_LIMIT = 50, MEASURE_LIMIT = 50, MEASURE_CHART_LIMIT = 60;

  var ALL_EXERCISES = [
    // Pecho
    { key: 'bench_press', es: 'Press de banca plana', en: 'Flat bench press', pt: 'Supino reto', fr: 'Développé couché', it: 'Panca piana', de: 'Bankdrücken (flach)', ru: 'Жим штанги лежа', ja: 'ベンチプレス', muscle: 'pecho', pattern: 'empuje_h', equipment: ['barra', 'banco'], tipo: 'barra' },
    { key: 'db_bench_press', es: 'Press plano con mancuernas', en: 'Flat dumbbell press', pt: 'Supino reto com halteres', fr: 'Développé couché avec haltères', it: 'Distensioni su panca con manubri', de: 'Kurzhantel-Bankdrücken', ru: 'Жим гантелей лежа', ja: 'ダンベルベンチプレス', muscle: 'pecho', pattern: 'empuje_h', equipment: ['mancuernas', 'banco'], tipo: 'mancuernas' },
    { key: 'chest_press_mach', es: 'Press de pecho en máquina multifuncional', en: 'Machine chest press', pt: 'Supino na máquina multifuncional', fr: 'Presse pectoraux sur machine', it: 'Distensioni su panca alla macchina', de: 'Brustpresse (Maschine)', ru: 'Жим от груди в тренажере', ja: 'チェストプレスマシン', muscle: 'pecho', pattern: 'empuje_h', equipment: ['maquinas_pecho_hombro'], tipo: 'maquina' },
    { key: 'push_ups', es: 'Flexiones de brazos (lagartijas)', en: 'Push-ups', pt: 'Flexões de braço', fr: 'Pompes', it: 'Piegamenti sulle braccia', de: 'Liegestütze', ru: 'Отжимания от пола', ja: 'プッシュアップ (腕立て伏せ)', muscle: 'pecho', pattern: 'empuje_h', equipment: ['peso_corporal'], tipo: 'peso_corporal' },
    { key: 'db_incline_press', es: 'Press inclinado con mancuernas', en: 'Incline dumbbell press', pt: 'Supino inclinado com halteres', fr: 'Développé incliné avec haltères', it: 'Distensioni inclinate con manubri', de: 'Schrägbankdrücken mit Kurzhanteln', ru: 'Жим гантелей на наклонной скамье', ja: 'インクラインダンベルプレス', muscle: 'pecho', pattern: 'empuje_h', equipment: ['mancuernas', 'banco'], tipo: 'mancuernas' },
    { key: 'db_flyes', es: 'Aperturas con mancuernas', en: 'Dumbbell flyes', pt: 'Crucifixo com halteres', fr: 'Écartés avec haltères', it: 'Croci con manubri', de: 'Kurzhantel-Fliegende', ru: 'Разведение гантелей лежа', ja: 'ダンベルフライ', muscle: 'pecho', pattern: 'aislamiento', equipment: ['mancuernas', 'banco'], tipo: 'mancuernas' },
    { key: 'pec_deck', es: 'Aperturas en máquina (pec deck)', en: 'Pec deck fly', pt: 'Voador / Peck deck', fr: 'Écarté sur machine (pec deck)', it: 'Pectoral machine (pec deck)', de: 'Pec Deck / Butterfly', ru: 'Баттерфляй (Пек-дек)', ja: 'ペックデックフライ', muscle: 'pecho', pattern: 'aislamiento', equipment: ['maquinas_pecho_hombro'], tipo: 'maquina' },
    { key: 'cable_chest_fly', es: 'Cruces de poleas para pecho', en: 'Cable chest fly', pt: 'Crucifixo no cabo', fr: 'Écartés à la poulie', it: 'Croci ai cavi', de: 'Kabelzug-Fliegende', ru: 'Сведение рук в кроссовере', ja: 'ケーブルチェストフライ', muscle: 'pecho', pattern: 'aislamiento', equipment: ['poleas'], tipo: 'poleas' },
    { key: 'dips', es: 'Fondos en paralelas', en: 'Parallel bar dips', pt: 'Mergulho nas paralelas', fr: 'Dips aux barres parallèles', it: 'Dip alle parallele', de: 'Barren-Dips', ru: 'Отжимания на брусьях', ja: 'ディップス', muscle: 'pecho', pattern: 'empuje_v', equipment: ['barra_dominadas'], tipo: 'peso_corporal' },

    // Espalda
    { key: 'deadlift', es: 'Peso muerto', en: 'Deadlift', pt: 'Levantamento terra', fr: 'Soulevé de terre', it: 'Stacco da terra', de: 'Kreuzheben', ru: 'Становая тяга', ja: 'デッドリフト', muscle: 'espalda', pattern: 'bisagra', equipment: ['barra'], tipo: 'barra' },
    { key: 'barbell_row', es: 'Remo con barra', en: 'Barbell row', pt: 'Remada com barra', fr: 'Rowing barre', it: 'Rematore con bilanciere', de: 'Langhantelrudern', ru: 'Тяга штанги в наклоне', ja: 'バーベルベントオーバーロウ', muscle: 'espalda', pattern: 'tiron_h', equipment: ['barra'], tipo: 'barra' },
    { key: 'db_row', es: 'Remo con mancuerna', en: 'Dumbbell row', pt: 'Remada com haltere', fr: 'Rowing avec haltère', it: 'Rematore con manubrio', de: 'Einarmiges Kurzhantelrudern', ru: 'Тяга гантели в наклоне', ja: 'ワンハンドダンベルロウ', muscle: 'espalda', pattern: 'tiron_h', equipment: ['mancuernas'], tipo: 'mancuernas', perSide: true },
    { key: 'inverted_row', es: 'Remo invertido (barra o TRX)', en: 'Inverted row', pt: 'Remada invertida', fr: 'Rowing inversé', it: 'Rematore inverso', de: 'Invertiertes Rudern', ru: 'Тяга в наклоне (инвертированная)', ja: 'インバーテッドロウ', muscle: 'espalda', pattern: 'tiron_h', equipment: ['barra_dominadas'], tipo: 'peso_corporal' },
    { key: 'lat_pulldown', es: 'Jalón al pecho', en: 'Lat pulldown', pt: 'Puxada alta', fr: 'Tirage poitrine', it: 'Lat machine avanti', de: 'Latzug zur Brust', ru: 'Тяга верхнего блока к груди', ja: 'ラットプルダウン', muscle: 'espalda', pattern: 'tiron_v', equipment: ['maquina_jalon_remo'], tipo: 'maquina' },
    { key: 'close_lat_pulldown', es: 'Jalón al pecho agarre cerrado', en: 'Close-grip lat pulldown', pt: 'Puxada alta pegada fechada', fr: 'Tirage poitrine prise serrée', it: 'Lat machine presa stretta', de: 'Latzug im engen Griff', ru: 'Тяга верхнего блока узким хватом', ja: 'ナローグラットプルダウン', muscle: 'espalda', pattern: 'tiron_v', equipment: ['maquina_jalon_remo'], tipo: 'maquina' },
    { key: 'row_mach', es: 'Remo en máquina multifuncional', en: 'Machine row', pt: 'Remada na máquina multifuncional', fr: 'Rowing sur machine', it: 'Rematore alla macchina', de: 'Rudern an der Maschine', ru: 'Тяга в тренажере (гребля)', ja: 'シーテッドローマシン', muscle: 'espalda', pattern: 'tiron_h', equipment: ['maquina_jalon_remo'], tipo: 'maquina' },
    { key: 'pull_ups', es: 'Dominadas pronas', en: 'Pull-ups', pt: 'Barra fixa pronada', fr: 'Tractions en pronation', it: 'Trazioni alla sbarra', de: 'Klimmzüge (Obergriff)', ru: 'Подтягивания прямым хватом', ja: 'プルアップ (順手懸垂)', muscle: 'espalda', pattern: 'tiron_v', equipment: ['barra_dominadas'], tipo: 'peso_corporal' },
    { key: 'chin_ups', es: 'Dominadas supinas', en: 'Chin-ups', pt: 'Barra fixa supinada', fr: 'Tractions en supination', it: 'Trazioni presa inversa', de: 'Klimmzüge (Untergriff)', ru: 'Подтягивания обратным хватом', ja: 'チンアップ (逆手懸垂)', muscle: 'espalda', pattern: 'tiron_v', equipment: ['barra_dominadas'], tipo: 'peso_corporal' },
    { key: 'seated_cable_row', es: 'Remo sentado en polea', en: 'Seated cable row', pt: 'Remada baixa no cabo', fr: 'Tirage horizontal à la poulie', it: 'Pulley basso al cavo', de: 'Kabelrudern sitzend', ru: 'Горизонтальная тяга блока', ja: 'シーテッドケーブルロウ', muscle: 'espalda', pattern: 'tiron_h', equipment: ['poleas'], tipo: 'poleas' },
    { key: 'db_shrugs', es: 'Encogimientos de hombros con mancuernas', en: 'Dumbbell shrugs', pt: 'Encolhimento de ombros com halteres', fr: 'Shrugs avec haltères', it: 'Scrollate con manubri', de: 'Kurzhantel-Shrugs', ru: 'Шраги с гантелями', ja: 'ダンベルシュラッグ', muscle: 'espalda', pattern: 'aislamiento', equipment: ['mancuernas'], tipo: 'mancuernas' },

    // Hombros
    { key: 'military_press', es: 'Press militar con barra', en: 'Barbell overhead press', pt: 'Desenvolvimento militar com barra', fr: 'Développé militaire barre', it: 'Military press con bilanciere', de: 'Military Press (Langhantel)', ru: 'Армейский жим штанги стоя', ja: 'ミリタリープレス (オーバーヘッドプレス)', muscle: 'hombros', pattern: 'empuje_v', equipment: ['barra'], tipo: 'barra' },
    { key: 'db_shoulder_press', es: 'Press de hombros con mancuernas', en: 'Dumbbell shoulder press', pt: 'Desenvolvimento com halteres', fr: 'Développé épaules avec haltères', it: 'Distensioni spalle con manubri', de: 'Schulterdrücken mit Kurzhanteln', ru: 'Жим гантелей сидя/стоя', ja: 'ダンベルショルダープレス', muscle: 'hombros', pattern: 'empuje_v', equipment: ['mancuernas'], tipo: 'mancuernas' },
    { key: 'db_military_press', es: 'Press militar con mancuernas', en: 'Dumbbell military press', pt: 'Desenvolvimento militar com halteres', fr: 'Développé militaire avec haltères', it: 'Military press con manubri', de: 'Militärpress mit Kurzhanteln', ru: 'Армейский жим гантелей', ja: 'ダンベルミリタリープレス', muscle: 'hombros', pattern: 'empuje_v', equipment: ['mancuernas'], tipo: 'mancuernas' },
    { key: 'shoulder_press_mach', es: 'Press de hombros en máquina', en: 'Machine shoulder press', pt: 'Desenvolvimento na máquina', fr: 'Presse épaules sur machine', it: 'Shoulder press alla macchina', de: 'Schulterpresse (Maschine)', ru: 'Жим на плечи в тренажере', ja: 'ショルダープレスマシン', muscle: 'hombros', pattern: 'empuje_v', equipment: ['maquinas_pecho_hombro'], tipo: 'maquina' },
    { key: 'db_lateral_raise', es: 'Elevaciones laterales con mancuernas', en: 'Dumbbell lateral raises', pt: 'Elevações laterais com halteres', fr: 'Élévations latérales avec haltères', it: 'Alzate laterali con manubri', de: 'Seitheben mit Kurzhanteln', ru: 'Махи гантелями в стороны', ja: 'サイドレイズ', muscle: 'hombros', pattern: 'aislamiento', equipment: ['mancuernas'], tipo: 'mancuernas' },
    { key: 'db_rear_delt', es: 'Elevaciones posteriores con mancuernas', en: 'Dumbbell rear delt flyes', pt: 'Elevações posteriores com halteres', fr: 'Élévations postérieures com halteres', it: 'Alzate posteriori con manubri', de: 'Vorgebeugtes Seitheben', ru: 'Разведение гантелей в наклоне', ja: 'リアレイズ', muscle: 'hombros', pattern: 'aislamiento', equipment: ['mancuernas'], tipo: 'mancuernas' },
    { key: 'cable_face_pull', es: 'Face pull en polea', en: 'Cable face pull', pt: 'Face pull no cabo', fr: 'Face pull à la poulie', it: 'Face pull ai cavi', de: 'Face Pulls am Kabelzug', ru: 'Тяга каната к лицу (Face Pull)', ja: 'ケーブルフェイスプル', muscle: 'hombros', pattern: 'aislamiento', equipment: ['poleas'], tipo: 'poleas' },
    { key: 'pike_push_ups', es: 'Flexiones pica (hombros)', en: 'Pike push-ups', pt: 'Flexões em pique', fr: 'Pompes en pique', it: 'Pike push-up', de: 'Pike-Liegestütze', ru: 'Отжимания уголком (Pike)', ja: 'パイクプッシュアップ', muscle: 'hombros', pattern: 'empuje_v', equipment: ['peso_corporal'], tipo: 'peso_corporal' },

    // Brazos
    { key: 'barbell_curl', es: 'Curl con barra', en: 'Barbell curl', pt: 'Rosca com barra', fr: 'Curl barre', it: 'Curl con bilanciere', de: 'Langhantel-Curl', ru: 'Подъем штанги на бицепс', ja: 'バーベルカール', muscle: 'biceps', pattern: 'aislamiento', equipment: ['barra'], tipo: 'barra' },
    { key: 'db_curl', es: 'Curl con mancuernas', en: 'Dumbbell curl', pt: 'Rosca com halteres', fr: 'Curl avec haltères', it: 'Curl con manubri', de: 'Kurzhantel-Curl', ru: 'Подъем гантелей на бицепс', ja: 'ダンベルカール', muscle: 'biceps', pattern: 'aislamiento', equipment: ['mancuernas'], tipo: 'mancuernas' },
    { key: 'biceps_cable', es: 'Bíceps en polea', en: 'Cable bicep curl', pt: 'Rosca no cabo', fr: 'Curl biceps à la poulie', it: 'Curl bicipiti ai cavi', de: 'Kabelzug-Bizepscurl', ru: 'Сгибание рук на бицепс в блоке', ja: 'ケーブルバイセップスカール', muscle: 'biceps', pattern: 'aislamiento', equipment: ['poleas'], tipo: 'poleas' },
    { key: 'db_hammer_curl', es: 'Curl martillo con mancuernas', en: 'Dumbbell hammer curl', pt: 'Rosca martelo com halteres', fr: 'Curl marteau avec haltères', it: 'Curl a martello con manubri', de: 'Hammercurls', ru: 'Молотковые сгибания (Молотки)', ja: 'ハンマーカール', muscle: 'biceps', pattern: 'aislamiento', equipment: ['mancuernas'], tipo: 'mancuernas' },
    { key: 'triceps_cable', es: 'Tríceps en polea', en: 'Cable triceps pushdown', pt: 'Tríceps no cabo', fr: 'Extension triceps à la poulie', it: 'Pushdown tricipiti ai cavi', de: 'Trizepsdrücken am Kabelzug', ru: 'Разгибание рук на трицепс в блоке', ja: 'ケーブルトライセプスプッシュダウン', muscle: 'triceps', pattern: 'aislamiento', equipment: ['poleas'], tipo: 'poleas' },
    { key: 'db_triceps_ext', es: 'Extensión de tríceps con mancuerna', en: 'Dumbbell overhead triceps extension', pt: 'Extensão de tríceps com haltere', fr: 'Extension triceps avec haltère', it: 'Estensioni tricipiti con manubrio', de: 'Kurzhantel-Trizepsdrücken über Kopf', ru: 'Французский жим с гантелью из-за головы', ja: 'ダンベルオーバーヘッドトライセプスエクステンション', muscle: 'triceps', pattern: 'aislamiento', equipment: ['mancuernas'], tipo: 'mancuernas' },
    { key: 'db_triceps_copa', es: 'Extensión de tríceps en copa (mancuerna)', en: 'Cup-grip dumbbell triceps extension', pt: 'Extensão de tríceps em copa (halter)', fr: 'Extension triceps en coupe (haltère)', it: 'Estensione tricipiti a coppa (manubrio)', de: 'Trizepsdrücken im Bechergriff (Kurzhantel)', ru: 'Разгибание трицепса «чашкой» с гантелью', ja: 'カップグリップ・ダンベルトライセプスエクステンション', muscle: 'triceps', pattern: 'aislamiento', equipment: ['mancuernas'], tipo: 'mancuernas' },
    { key: 'bench_dips', es: 'Fondos en banco para tríceps', en: 'Bench dips for triceps', pt: 'Tríceps no banco', fr: 'Dips sur banc pour triceps', it: 'Dip su panca per tricipiti', de: 'Bank-Dips für Trizeps', ru: 'Обратные отжимания от скамьи', ja: 'ベンチディップス', muscle: 'triceps', pattern: 'empuje_v', equipment: ['banco'], tipo: 'peso_corporal' },

    // Piernas
    { key: 'barbell_squat', es: 'Sentadilla con barra', en: 'Barbell back squat', pt: 'Agachamento com barra', fr: 'Squat à la barre', it: 'Squat con bilanciere', de: 'Kniebeugen mit Langhantel', ru: 'Приседания со штангой', ja: 'バーベルバックスクワット', muscle: 'piernas', pattern: 'sentadilla', equipment: ['barra'], tipo: 'barra' },
    { key: 'leg_press', es: 'Prensa de piernas', en: 'Leg press', pt: 'Leg press', fr: 'Presse à cuisses', it: 'Leg press', de: 'Beinpresse', ru: 'Жим ногами в тренажере', ja: 'レッグプレス', muscle: 'piernas', pattern: 'sentadilla', equipment: ['maquinas_pierna'], tipo: 'maquina' },
    { key: 'leg_extension', es: 'Extensión de cuádriceps en máquina', en: 'Leg extension', pt: 'Cadeira extensora', fr: 'Extension jambes machine', it: 'Leg extension', de: 'Beinstrecker (Maschine)', ru: 'Разгибание ног сидя в тренажере', ja: 'レッグエクステンション', muscle: 'piernas', pattern: 'aislamiento', equipment: ['maquinas_pierna'], tipo: 'maquina' },
    { key: 'leg_curl', es: 'Curl femoral en máquina', en: 'Leg curl', pt: 'Cadeira flexora', fr: 'Curl jambes machine', it: 'Leg curl', de: 'Beinbeuger (Maschine)', ru: 'Сгибание ног в тренажере', ja: 'レッグカール', muscle: 'piernas', pattern: 'aislamiento', equipment: ['maquinas_pierna'], tipo: 'maquina' },
    { key: 'db_goblet_squat', es: 'Sentadilla goblet con mancuerna', en: 'Dumbbell goblet squat', pt: 'Agachamento goblet com haltere', fr: 'Squat goblet avec haltère', it: 'Goblet squat con manubrio', de: 'Goblet Squat mit Kurzhantel', ru: 'Гоблет-приседания с гантелью', ja: 'ゴブレットスクワット', muscle: 'piernas', pattern: 'sentadilla', equipment: ['mancuernas'], tipo: 'mancuernas' },
    { key: 'db_lunges', es: 'Zancadas con mancuernas', en: 'Dumbbell lunges', pt: 'Passadas com halteres', fr: 'Fentes avec haltères', it: 'Affondi con manubri', de: 'Ausfallschritte mit Kurzhanteln', ru: 'Выпады с гантелями', ja: 'ダンベルランジ', muscle: 'piernas', pattern: 'sentadilla', equipment: ['mancuernas'], tipo: 'mancuernas', perSide: true },
    { key: 'romanian_deadlift', es: 'Peso muerto rumano con mancuernas', en: 'Dumbbell Romanian deadlift', pt: 'Levantamento terra romeno com halteres', fr: 'Soulevé de terre roumain avec haltères', it: 'Stacco rumeno con manubri', de: 'Rumänisches Kreuzheben mit Kurzhanteln', ru: 'Румынская тяга с гантелями', ja: 'ルーマニアンデッドリフト', muscle: 'piernas', pattern: 'bisagra', equipment: ['mancuernas'], tipo: 'mancuernas' },
    { key: 'bodyweight_squat', es: 'Sentadilla libre (peso corporal)', en: 'Bodyweight squat', pt: 'Agachamento livre', fr: 'Squat poids du corps', it: 'Squat a corpo libero', de: 'Kniebeugen (Körpergewicht)', ru: 'Воздушные приседания (собственный вес)', ja: '自重スクワット', muscle: 'piernas', pattern: 'sentadilla', equipment: ['peso_corporal'], tipo: 'peso_corporal' },
    { key: 'bulgarian_split_squat', es: 'Sentadilla búlgara', en: 'Bulgarian split squat', pt: 'Agachamento búlgaro', fr: 'Squat bulgare', it: 'Squat bulgaro', de: 'Bulgarische Kniebeugen', ru: 'Болгарские приседания', ja: 'ブルガリアンスクワット', muscle: 'piernas', pattern: 'sentadilla', equipment: ['peso_corporal'], tipo: 'peso_corporal' },
    { key: 'glute_bridge', es: 'Puente de glúteos', en: 'Glute bridge', pt: 'Elevação pélvica', fr: 'Pont de fessiers', it: 'Ponte glutei', de: 'Glute Bridge / Beckenheben', ru: 'Ягодичный мостик', ja: 'グルートブリッジ', muscle: 'piernas', pattern: 'bisagra', equipment: ['peso_corporal'], tipo: 'peso_corporal' },
    { key: 'barbell_hip_thrust', es: 'Hip thrust con barra', en: 'Barbell hip thrust', pt: 'Hip thrust com barra', fr: 'Hip thrust avec barre', it: 'Hip thrust con bilanciere', de: 'Hip Thrust mit Langhantel', ru: 'Жим бедер со штангой (hip thrust)', ja: 'バーベルヒップスラスト', muscle: 'piernas', pattern: 'bisagra', equipment: ['barra'], tipo: 'barra' },
    { key: 'calf_raises', es: 'Elevación de talones (gemelos)', en: 'Standing calf raises', pt: 'Elevação de panturrilhas', fr: 'Mollets debout', it: 'Calf raise in piedi', de: 'Wadenheben im Stehen', ru: 'Подъемы на носки стоя (икры)', ja: 'スタンディングカーフレイズ', muscle: 'piernas', pattern: 'aislamiento', equipment: ['peso_corporal'], tipo: 'peso_corporal' },
    { key: 'machine_calf_raise', es: 'Gemelos en máquina', en: 'Machine calf raise', pt: 'Elevação de panturrilhas na máquina', fr: 'Mollets sur machine', it: 'Calf raise alla macchina', de: 'Wadenheben an der Maschine', ru: 'Подъемы на носки в тренажере', ja: 'マシンカーフレイズ', muscle: 'piernas', pattern: 'aislamiento', equipment: ['maquinas_pierna'], tipo: 'maquina' },

    // Core
    { key: 'plank', es: 'Plancha abdominal', en: 'Plank', pt: 'Prancha abdominal', fr: 'Gainage planche', it: 'Plank addominale', de: 'Plank / Unterarmstütz', ru: 'Планка', ja: 'プランク', muscle: 'core', pattern: 'core', equipment: ['peso_corporal'], tipo: 'peso_corporal' },
    { key: 'cable_crunch', es: 'Crunch abdominal en polea', en: 'Cable crunch', pt: 'Abdominal no cabo', fr: 'Crunch à la poulie', it: 'Crunch ai cavi', de: 'Cable Crunch am Kabelzug', ru: 'Скручивания на блоке (Кранчи)', ja: 'ケーブルクランチ', muscle: 'core', pattern: 'core', equipment: ['poleas'], tipo: 'poleas' },
    { key: 'hanging_leg_raise', es: 'Elevación de piernas colgado', en: 'Hanging leg raises', pt: 'Elevação de pernas na barra', fr: 'Relevé de jambes à la barre', it: 'Alzate gambe alla sbarra', de: 'Beinheben hängend', ru: 'Подъем ног в висе', ja: 'ハンギングレッグレイズ', muscle: 'core', pattern: 'core', equipment: ['barra_dominadas'], tipo: 'peso_corporal' }
  ];

  var CATALOG = {
    all: ALL_EXERCISES,
    maquina: [],
    barra: [],
    mancuernas: [],
    poleas: [],
    peso_corporal: [],
    otro: []
  };

  var EX_NAME_MAP = {};
  var NORM_EX_MAP = {};

  ALL_EXERCISES.forEach(function (item) {
    if (CATALOG[item.tipo]) CATALOG[item.tipo].push(item);
    EX_NAME_MAP[item.key] = item;
    NORM_EX_MAP[item.key.toLowerCase()] = item.key;
    SUPPORTED_LANGS.forEach(function (lang) {
      if (item[lang]) NORM_EX_MAP[item[lang].trim().toLowerCase()] = item.key;
    });
  });

  // Los catálogos nuevos pueden sobrescribir el nombre desde js/i18n/ (liftExerciseNames).
  function getExerciseName(key, lang) {
    var dict = I18N[lang] || I18N.es || {};
    var names = dict.liftExerciseNames || {};
    if (names[key]) return names[key];
    var item = EX_NAME_MAP[key];
    if (item) return item[lang] || item.es;
    return key;
  }

  /* ---------- selector inteligente de ejercicios (pesas) ---------- */
  var LIFT_EQUIP_GROUPS = ['mancuernas', 'barra', 'poleas', 'maquinas_pierna', 'maquinas_pecho_hombro', 'peso_corporal', 'casa'];
  var LIFT_MUSCLE_FILTERS = ['all', 'pecho', 'espalda', 'hombros', 'brazos', 'piernas', 'core'];
  var CUSTOM_EXERCISE_VALUE = '__custom__';

  // Un mismo movimiento puede pertenecer a varios grupos (ej.: las mancuernas
  // también son "equipo en casa"). Así el selector se adapta sin duplicar catálogos.
  function getExerciseLiftGroups(item) {
    var groups = [];
    if (!item) return groups;
    var eq = item.equipment || [];
    if (item.tipo === 'mancuernas') groups.push('mancuernas');
    if (item.tipo === 'barra') groups.push('barra');
    if (item.tipo === 'poleas') groups.push('poleas');
    if (item.tipo === 'maquina') {
      if (eq.indexOf('maquinas_pierna') >= 0) groups.push('maquinas_pierna');
      if (eq.indexOf('maquinas_pecho_hombro') >= 0 || eq.indexOf('maquina_jalon_remo') >= 0) {
        groups.push('maquinas_pecho_hombro');
      }
    }
    if (item.tipo === 'peso_corporal') groups.push('peso_corporal');
    if (item.tipo === 'mancuernas' || item.tipo === 'peso_corporal' || eq.indexOf('banco') >= 0) {
      groups.push('casa');
    }
    return groups;
  }

  function normalizeLiftGroup(tipo) {
    if (LIFT_EQUIP_GROUPS.indexOf(tipo) >= 0) return tipo;
    if (tipo === 'maquina' || tipo === 'maquinas') return 'maquinas_pecho_hombro';
    if (tipo === 'otro' || tipo === 'all') return 'casa';
    return 'mancuernas';
  }

  function getLiftMuscleFilter(item) {
    if (!item) return 'all';
    if (item.muscle === 'biceps' || item.muscle === 'triceps') return 'brazos';
    return LIFT_MUSCLE_FILTERS.indexOf(item.muscle) >= 0 ? item.muscle : 'all';
  }

  function muscleMatchesFilter(item, filter) {
    if (!filter || filter === 'all') return true;
    if (filter === 'brazos') return item.muscle === 'biceps' || item.muscle === 'triceps';
    return item.muscle === filter;
  }

  function getCanonicalExerciseKey(rawName) {
    if (!rawName) return '';
    var lower = String(rawName).trim().toLowerCase();
    return NORM_EX_MAP[lower] || lower;
  }

  var EQUIPMENT_INFO = [
    { id: 'mancuernas', i18nKey: 'equipMancuernas' },
    { id: 'barra', i18nKey: 'equipBarra' },
    { id: 'banco', i18nKey: 'equipBanco' },
    { id: 'poleas', i18nKey: 'equipPoleas' },
    { id: 'maquina_jalon_remo', i18nKey: 'equipJalonRemo' },
    { id: 'maquinas_pierna', i18nKey: 'equipPierna' },
    { id: 'maquinas_pecho_hombro', i18nKey: 'equipPechoHombro' },
    { id: 'barra_dominadas', i18nKey: 'equipDominadas' },
    { id: 'peso_corporal', i18nKey: 'equipPesoCorporal' }
  ];

  var EQUIP_PRESETS = {
    all: ['mancuernas', 'barra', 'banco', 'poleas', 'maquina_jalon_remo', 'maquinas_pierna', 'maquinas_pecho_hombro', 'barra_dominadas', 'peso_corporal'],
    home: ['mancuernas', 'banco', 'barra_dominadas', 'peso_corporal'],
    bodyweight: ['peso_corporal']
  };

  var GOALS = {
    hypertrophy: {
      key: 'hypertrophy',
      rest: 90,
      setsStr: '3-4 × 8-12',
      defaultSets: 3,
      defaultReps: 10
    },
    strength: {
      key: 'strength',
      rest: 150,
      setsStr: '4-5 × 4-6',
      defaultSets: 4,
      defaultReps: 5
    },
    toning: {
      key: 'toning',
      rest: 60,
      setsStr: '3 × 12-15',
      defaultSets: 3,
      defaultReps: 12
    },
    weight_loss: {
      key: 'weight_loss',
      rest: 45,
      setsStr: '3-4 × 15-20',
      defaultSets: 3,
      defaultReps: 15
    }
  };

  var SPLIT_DAYS = {
    current: [5, 0, 2, 4],
    ppl: [0, 1, 2, 4, 5],
    upper_lower: [0, 1, 3, 4],
    full_body: [0, 2, 4]
  };

  // Catálogo de ejercicios por división y sesión. Cada slot mantiene varias
  // variantes (barra, mancuernas, máquina, poleas o peso corporal) para que el
  // objetivo y el equipamiento disponible cambien la selección real, no solo
  // las series y repeticiones. "current" es la rutina en casa: usa mancuernas,
  // banco, barra de dominadas y peso corporal, sin barra olímpica ni máquinas.
  var SPLIT_CANDIDATES = {
    current: {
      5: [
        ['db_bench_press', 'push_ups', 'db_incline_press', 'dips'],
        ['db_incline_press', 'db_flyes', 'push_ups', 'db_bench_press'],
        ['db_shoulder_press', 'db_military_press', 'pike_push_ups', 'dips'],
        ['db_lateral_raise', 'db_rear_delt', 'pike_push_ups'],
        ['db_triceps_ext', 'db_triceps_copa', 'bench_dips', 'dips']
      ],
      0: [
        ['romanian_deadlift', 'glute_bridge', 'bulgarian_split_squat', 'bodyweight_squat'],
        ['pull_ups', 'chin_ups', 'db_row', 'db_shrugs'],
        ['db_row', 'db_shrugs', 'pull_ups', 'chin_ups', 'inverted_row'],
        ['db_curl', 'db_hammer_curl', 'db_triceps_ext'],
        ['db_shrugs', 'db_rear_delt', 'plank']
      ],
      2: [
        ['db_incline_press', 'db_bench_press', 'push_ups', 'dips'],
        ['db_shoulder_press', 'db_military_press', 'pike_push_ups'],
        ['db_flyes', 'push_ups', 'dips', 'db_bench_press'],
        ['db_lateral_raise', 'db_rear_delt', 'pike_push_ups'],
        ['db_triceps_copa', 'db_triceps_ext', 'bench_dips', 'dips']
      ],
      4: [
        ['db_row', 'inverted_row', 'db_shrugs', 'pull_ups', 'chin_ups'],
        ['chin_ups', 'pull_ups', 'db_row'],
        ['db_hammer_curl', 'db_curl', 'db_triceps_copa'],
        ['db_rear_delt', 'db_shrugs', 'db_lateral_raise'],
        ['plank', 'hanging_leg_raise', 'bench_dips']
      ]
    },
    ppl: {
      0: [
        ['bench_press', 'db_bench_press', 'chest_press_mach', 'push_ups'],
        ['db_incline_press', 'military_press', 'shoulder_press_mach', 'dips'],
        ['db_flyes', 'pec_deck', 'cable_chest_fly'],
        ['db_lateral_raise', 'cable_face_pull', 'db_rear_delt'],
        ['triceps_cable', 'db_triceps_ext', 'bench_dips']
      ],
      1: [
        ['lat_pulldown', 'pull_ups', 'close_lat_pulldown', 'chin_ups'],
        ['barbell_row', 'db_row', 'row_mach', 'seated_cable_row', 'inverted_row'],
        ['db_rear_delt', 'cable_face_pull', 'db_shrugs'],
        ['barbell_curl', 'db_curl', 'biceps_cable'],
        ['db_hammer_curl', 'db_curl', 'biceps_cable', 'plank']
      ],
      2: [
        ['barbell_squat', 'leg_press', 'db_goblet_squat', 'bodyweight_squat'],
        ['romanian_deadlift', 'leg_curl', 'deadlift', 'glute_bridge'],
        ['leg_extension', 'db_lunges', 'bulgarian_split_squat', 'bodyweight_squat'],
        ['calf_raises', 'machine_calf_raise'],
        ['plank', 'hanging_leg_raise', 'cable_crunch']
      ],
      4: [
        ['db_shoulder_press', 'military_press', 'shoulder_press_mach', 'pike_push_ups'],
        ['db_bench_press', 'bench_press', 'chest_press_mach', 'push_ups'],
        ['dips', 'db_incline_press', 'db_flyes', 'pec_deck', 'cable_chest_fly'],
        ['db_lateral_raise', 'cable_face_pull', 'db_rear_delt'],
        ['db_triceps_ext', 'triceps_cable', 'bench_dips']
      ],
      5: [
        ['deadlift', 'barbell_squat', 'leg_press', 'db_goblet_squat'],
        ['pull_ups', 'lat_pulldown', 'close_lat_pulldown', 'chin_ups'],
        ['db_row', 'barbell_row', 'row_mach', 'seated_cable_row'],
        ['db_curl', 'barbell_curl', 'biceps_cable'],
        ['romanian_deadlift', 'leg_curl', 'glute_bridge'],
        ['calf_raises', 'machine_calf_raise', 'hanging_leg_raise', 'plank']
      ]
    },
    upper_lower: {
      0: [
        ['bench_press', 'db_bench_press', 'chest_press_mach', 'push_ups'],
        ['barbell_row', 'db_row', 'row_mach', 'seated_cable_row', 'inverted_row'],
        ['db_shoulder_press', 'military_press', 'shoulder_press_mach', 'pike_push_ups'],
        ['lat_pulldown', 'pull_ups', 'close_lat_pulldown', 'chin_ups'],
        ['triceps_cable', 'db_triceps_ext', 'bench_dips', 'dips'],
        ['db_curl', 'barbell_curl', 'db_hammer_curl', 'biceps_cable']
      ],
      1: [
        ['barbell_squat', 'leg_press', 'db_goblet_squat', 'bodyweight_squat'],
        ['romanian_deadlift', 'leg_curl', 'deadlift', 'glute_bridge'],
        ['leg_extension', 'db_lunges', 'bulgarian_split_squat', 'bodyweight_squat'],
        ['calf_raises', 'machine_calf_raise'],
        ['plank', 'hanging_leg_raise', 'cable_crunch']
      ],
      3: [
        ['db_incline_press', 'bench_press', 'chest_press_mach', 'push_ups'],
        ['pull_ups', 'lat_pulldown', 'close_lat_pulldown', 'chin_ups'],
        ['db_lateral_raise', 'military_press', 'cable_face_pull', 'db_rear_delt'],
        ['row_mach', 'seated_cable_row', 'db_row', 'barbell_row', 'inverted_row'],
        ['db_hammer_curl', 'barbell_curl', 'biceps_cable', 'db_curl'],
        ['db_triceps_ext', 'triceps_cable', 'dips', 'bench_dips']
      ],
      4: [
        ['deadlift', 'romanian_deadlift', 'leg_curl', 'glute_bridge'],
        ['barbell_hip_thrust', 'leg_press', 'barbell_squat', 'db_goblet_squat'],
        ['db_lunges', 'bulgarian_split_squat', 'leg_extension', 'bodyweight_squat'],
        ['machine_calf_raise', 'calf_raises'],
        ['hanging_leg_raise', 'plank', 'cable_crunch']
      ]
    },
    full_body: {
      0: [
        ['barbell_squat', 'db_goblet_squat', 'leg_press', 'bodyweight_squat'],
        ['bench_press', 'db_bench_press', 'chest_press_mach', 'push_ups'],
        ['barbell_row', 'db_row', 'row_mach', 'seated_cable_row', 'inverted_row'],
        ['military_press', 'db_shoulder_press', 'db_military_press', 'shoulder_press_mach', 'pike_push_ups', 'db_lateral_raise'],
        ['barbell_curl', 'db_curl', 'db_hammer_curl', 'biceps_cable']
      ],
      2: [
        ['romanian_deadlift', 'deadlift', 'leg_curl', 'glute_bridge'],
        ['db_incline_press', 'bench_press', 'db_bench_press', 'push_ups'],
        ['lat_pulldown', 'pull_ups', 'close_lat_pulldown', 'chin_ups'],
        ['db_lateral_raise', 'cable_face_pull', 'db_rear_delt'],
        ['db_triceps_ext', 'triceps_cable', 'bench_dips', 'dips']
      ],
      4: [
        ['leg_press', 'barbell_squat', 'bodyweight_squat', 'bulgarian_split_squat'],
        ['dips', 'db_bench_press', 'bench_press', 'push_ups'],
        ['seated_cable_row', 'db_row', 'row_mach', 'barbell_row', 'inverted_row'],
        ['db_lunges', 'bulgarian_split_squat', 'leg_extension', 'bodyweight_squat'],
        ['cable_face_pull', 'db_rear_delt', 'db_shrugs']
      ]
    }
  };

  // El objetivo no solo cambia series/repeticiones: también prioriza variantes.
  // Fuerza busca básicos con barra; hipertrofia prefiere mancuernas/máquinas y
  // aislamiento; metabólico/definición prioriza peso corporal y multiarticulares
  // dinámicos; tonificación combina peso corporal, mancuernas y máquinas con
  // más trabajo de aislamiento.
  var GOAL_SELECTION_PROFILES = {
    strength: { equipment: { barra: 6, mancuernas: 4, peso_corporal: 3, maquina: 1, poleas: 0 }, compound: 3, isolation: 0, dynamic: 0 },
    hypertrophy: { equipment: { mancuernas: 6, maquina: 4, poleas: 4, barra: 3, peso_corporal: 1 }, compound: 1, isolation: 1, dynamic: 0 },
    toning: { equipment: { peso_corporal: 6, mancuernas: 5, maquina: 4, poleas: 1, barra: 0 }, compound: 0, isolation: 2, dynamic: 0 },
    weight_loss: { equipment: { peso_corporal: 6, mancuernas: 4, poleas: 2, barra: 2, maquina: 0 }, compound: 2, isolation: 0, dynamic: 3 }
  };
  var COMPOUND_PATTERNS = { sentadilla: true, bisagra: true, empuje_h: true, empuje_v: true, tiron_h: true, tiron_v: true };
  var DYNAMIC_PATTERNS = { sentadilla: true, bisagra: true, empuje_h: true, tiron_h: true };

  function getGoalExerciseScore(key, goalKey) {
    var item = EX_NAME_MAP[key];
    if (!item) return 0;
    var profile = GOAL_SELECTION_PROFILES[goalKey] || GOAL_SELECTION_PROFILES.hypertrophy;
    var score = profile.equipment[item.tipo] != null ? profile.equipment[item.tipo] : 0;
    if (COMPOUND_PATTERNS[item.pattern]) score += profile.compound;
    else if (item.pattern === 'aislamiento') score += profile.isolation;
    if (profile.dynamic && DYNAMIC_PATTERNS[item.pattern]) score += profile.dynamic;
    if (profile.dynamic && item.pattern === 'core') score += 1;
    if (goalKey === 'strength' && item.tipo === 'peso_corporal' &&
        (item.pattern === 'tiron_v' || item.pattern === 'empuje_v')) {
      score += 2;
    }
    return score;
  }

  function orderExerciseCandidates(slot, goalKey) {
    return slot.map(function (key, index) {
      return { key: key, index: index, score: getGoalExerciseScore(key, goalKey) };
    }).sort(function (a, b) {
      return (b.score - a.score) || (a.index - b.index);
    }).map(function (entry) { return entry.key; });
  }

  var ROUTINE_DEF = {
    5: [
      ['bench_press', '4 × 6-10'],
      ['chest_press_mach', '3 × 10-12'],
      ['db_shoulder_press', '3 × 8-12'],
      ['db_lateral_raise', '3 × 12-15'],
      ['triceps_cable', '3 × 10-15']
    ],
    0: [
      ['deadlift', '3 × 5'],
      ['lat_pulldown', '3 × 8-12'],
      ['db_row', '3 × 10', 'perSide'],
      ['db_curl', '3 × 10-12'],
      ['db_shrugs', '3 × 12-15']
    ],
    2: [
      ['db_bench_press', '3 × 8-12'],
      ['shoulder_press_mach', '3 × 10-12'],
      ['db_flyes', '3 × 12-15'],
      ['db_lateral_raise', '3 × 12-15'],
      ['db_triceps_ext', '3 × 10-12']
    ],
    4: [
      ['barbell_row', '4 × 6-10'],
      ['row_mach', '3 × 10-12'],
      ['close_lat_pulldown', '3 × 10-12'],
      ['barbell_curl', '3 × 8-12'],
      ['db_rear_delt', '3 × 12-15']
    ]
  };

  var ORDER = [5, 0, 2, 4]; // sábado, lunes, miércoles, viernes
  var MEAL_KEYS = ['desayuno', 'almuerzo', 'merienda', 'cena', 'otros'];
  var LS_DAYS = (Storage.KEYS && Storage.KEYS.DAYS) || 'cf_days';
  var LS_LIFTS = (Storage.KEYS && Storage.KEYS.LIFTS) || 'cf_lifts';
  var LS_LANG = (Storage.KEYS && Storage.KEYS.LANG) || 'pulsefit_lang';
  var LS_CONFIG = (Storage.KEYS && Storage.KEYS.CONFIG) || 'pulsefit_routine_config';
  var LS_CARDIO_CONFIG = (Storage.KEYS && Storage.KEYS.CARDIO_CONFIG) || 'pulsefit_cardio_config';
  var LS_PLAN = (Storage.KEYS && Storage.KEYS.PLAN) || 'pulsefit_weekly_plan';
  var LS_MEASURES = (Storage.KEYS && Storage.KEYS.MEASURES) || 'pulsefit_body_measures';
  var LS_MEASURE_UNIT = (Storage.KEYS && Storage.KEYS.MEASURE_UNIT) || 'pulsefit_measure_unit';
  var LS_TEMPLATES = (Storage.KEYS && Storage.KEYS.TEMPLATES) || 'pulsefit_routine_templates_v2';
  var LS_NOTIF_ASKED = 'pulsefit_notif_asked';
  var days = {}, lifts = {}, weeklyPlan = null, measures = {}, measureUnit = 'kg';
  var templates = [];
  var calMonth = null, selectedCalDate = null, measureMetric = 'weight', cardioActivityManual = false;
  // Estado de las tarjetas sugeridas: en días "Sin pesas"/"Sin cardio" o de
  // descanso la rutina queda oculta hasta que el usuario pide verla.
  var planCardExpanded = { date: '', weights: false, cardio: false };

  // Opciones del configurador, separadas en dos subgrupos visuales. Se eliminaron
  // las opciones duplicadas de ciclismo y caminata/correr, ya cubiertas por
  // Bicicleta Exterior y Caminata / Aire Libre.
  var CARDIO_EQUIPMENT_INFO = [
    { id: 'outdoor_walk', i18nKey: 'cardioEquipOutdoorWalk', group: 'machines' },
    { id: 'treadmill', i18nKey: 'cardioEquipTreadmill', group: 'machines' },
    { id: 'stationary_bike', i18nKey: 'cardioEquipStationaryBike', group: 'machines' },
    { id: 'outdoor_bike', i18nKey: 'cardioEquipOutdoorBike', group: 'machines' },
    { id: 'elliptical', i18nKey: 'cardioEquipElliptical', group: 'machines' },
    { id: 'stairmaster', i18nKey: 'cardioEquipStairmaster', group: 'machines' },
    { id: 'rowing_machine', i18nKey: 'cardioEquipRowingMachine', group: 'machines' },
    { id: 'jump_rope', i18nKey: 'cardioEquipJumpRope', group: 'machines' },
    { id: 'swimming', i18nKey: 'activitySwimming', group: 'activities' },
    { id: 'boxing', i18nKey: 'activityBoxing', group: 'activities' },
    { id: 'calisthenics', i18nKey: 'activityCalisthenics', group: 'activities' },
    { id: 'yoga', i18nKey: 'activityYoga', group: 'activities' },
    { id: 'team_sports', i18nKey: 'activityTeamSports', group: 'activities' },
    { id: 'custom', i18nKey: 'activityCustom', group: 'activities' }
  ];

  var ALT_ACTIVITY_IDS = ['swimming', 'boxing', 'calisthenics', 'yoga', 'team_sports', 'custom'];

  // MET aproximado por actividad. Se combina con la intensidad y con el peso
  // corporal registrado para estimar las calorías automáticamente. Se conservan
  // los ids antiguos para seguir calculando sesiones guardadas anteriormente.
  var ACTIVITY_MET = {
    outdoor_walk: 4.5, treadmill: 9, stationary_bike: 7.5, outdoor_bike: 7,
    elliptical: 7, stairmaster: 8, rowing_machine: 8, jump_rope: 11,
    swimming: 8, cycling: 7.5, running: 9.5, boxing: 9,
    calisthenics: 6.5, yoga: 3, team_sports: 8, custom: 6, otro: 5
  };
  var INTENSITY_MET_FACTOR = { suave: 0.75, moderada: 1, alta: 1.3 };

  var CARDIO_PRESETS = {
    all: ['outdoor_walk', 'treadmill', 'stationary_bike', 'outdoor_bike', 'elliptical', 'stairmaster', 'rowing_machine', 'jump_rope',
      'swimming', 'boxing', 'calisthenics', 'yoga', 'team_sports', 'custom'],
    home_outdoor: ['outdoor_walk', 'outdoor_bike', 'jump_rope', 'calisthenics', 'yoga']
  };

  // Compatibilidad: las sesiones y configuraciones guardadas con los ids
  // duplicados se migran a las opciones canónicas que ya existen.
  var CARDIO_LEGACY_ID_MAP = { cycling: 'outdoor_bike', running: 'outdoor_walk' };
  var CARDIO_EQUIP_IDS = CARDIO_EQUIPMENT_INFO.map(function (it) { return it.id; });

  function normalizeCardioEquipment(list) {
    var source = Array.isArray(list) ? list : CARDIO_PRESETS.all;
    var out = [];
    source.forEach(function (rawId) {
      var id = CARDIO_LEGACY_ID_MAP[rawId] || rawId;
      if (CARDIO_EQUIP_IDS.indexOf(id) >= 0 && out.indexOf(id) < 0) out.push(id);
    });
    return out.length ? out : CARDIO_PRESETS.all.slice();
  }

  var CARDIO_GOALS = {
    fat_loss: {
      key: 'fat_loss',
      nameKey: 'cardioGoalFatLoss',
      targetKey: 'cardioTargetFatLoss',
      descKey: 'cardioGoalDescFatLoss',
      defaultMinutes: 45,
      defaultIntensity: 'moderada',
      targetDuration: '35-50 min',
      targetIntensity: 'moderada'
    },
    endurance: {
      key: 'endurance',
      nameKey: 'cardioGoalEndurance',
      targetKey: 'cardioTargetEndurance',
      descKey: 'cardioGoalDescEndurance',
      defaultMinutes: 40,
      defaultIntensity: 'moderada',
      targetDuration: '30-45 min',
      targetIntensity: 'moderada'
    },
    hiit: {
      key: 'hiit',
      nameKey: 'cardioGoalHiit',
      targetKey: 'cardioTargetHiit',
      descKey: 'cardioGoalDescHiit',
      defaultMinutes: 20,
      defaultIntensity: 'alta',
      targetDuration: '15-25 min',
      targetIntensity: 'alta'
    },
    health_steps: {
      key: 'health_steps',
      nameKey: 'cardioGoalHealthSteps',
      targetKey: 'cardioTargetHealthSteps',
      descKey: 'cardioGoalDescHealthSteps',
      defaultMinutes: 30,
      defaultIntensity: 'suave',
      defaultSteps: 8000,
      targetDuration: '20-30 min',
      targetIntensity: 'suave'
    }
  };

  var CARDIO_PROTOCOLS = {
    outdoor_walk: {
      fat_loss: {
        es: 'Caminata a paso vivo (5-6 km/h) en terreno plano o con ligera pendiente natural',
        en: 'Brisk walk (5-6 km/h) on flat terrain or gentle natural slopes',
        pt: 'Caminhada em ritmo acelerado (5-6 km/h) em terreno plano ou aclives leves',
        fr: 'Marche rapide (5-6 km/h) sur terrain plat ou légères montées',
        it: 'Camminata a passo svelto (5-6 km/h) su terreno pianeggiante o leggere salite',
        de: 'Zügiges Gehen (5-6 km/h) auf flachem Gelände oder leichten Steigungen',
        ru: 'Быстрая ходьба (5-6 км/ч) по ровной местности или с легким уклоном',
        ja: '平地または緩やかな傾斜での早歩き (時速5〜6km)'
      },
      endurance: {
        es: 'Marcha rápida y sostenida con variaciones de ritmo y subidas',
        en: 'Sustained brisk power walk with pace variations and uphill segments',
        pt: 'Marcha rápida e contínua com variações de ritmo e subidas',
        fr: 'Marche sportive soutenue avec variations de cadence et dénivelés',
        it: 'Marcia veloce e sostenuta con variazioni di passo e pendenze',
        de: 'Dauerhaftes Power-Walking mit Tempovariationen und Steigungen',
        ru: 'Длительная спортивная ходьба с чередованием темпа и подъемами',
        ja: 'ペースの変化と上り坂を交えた持続的なパワーウォーキング'
      },
      hiit: {
        es: 'Intervalos: 1 min paso rápido/trote ligero / 1 min caminata suave de recuperación',
        en: 'Intervals: 1 min power walk/light jog / 1 min easy recovery walk',
        pt: 'Intervalos: 1 min caminhada rápida/trote / 1 min caminhada leve de recuperação',
        fr: 'Intervalles : 1 min marche rapide/trot / 1 min marche lente de récupération',
        it: 'Intervalli: 1 min passo rapido/corsetta / 1 min camminata lenta di recupero',
        de: 'Intervalle: 1 Min. schnelles Gehen/leichtes Joggen / 1 Min. langsames Gehen zur Erholung',
        ru: 'Интервалы: 1 мин быстрая ходьба/легкий бег / 1 мин медленная восстановительная ходьба',
        ja: 'インターバル: 1分間早歩き・軽いジョグ / 1分間ゆっくり歩行で回復'
      },
      health_steps: {
        es: 'Paseo activo y fluido a ritmo cómodo buscando sumar 8.000 pasos diarios',
        en: 'Comfortable steady walk aiming to reach the 8,000 daily steps goal',
        pt: 'Passeio ativo e agradável com o objetivo de alcançar 8.000 passos diários',
        fr: 'Balade active à allure confortable pour atteindre l\'objectif de 8 000 pas',
        it: 'Passeggiata attiva a passo confortevole per raggiungere gli 8.000 passi',
        de: 'Angenehmer Spaziergang in gleichmäßigem Tempo für das Ziel von 8.000 Schritten',
        ru: 'Спокойная прогулка в комфортном темпе для набора 8 000 шагов в день',
        ja: '1日8,000歩の達成を目指す、心地よいペースでのウォーキング'
      }
    },
    treadmill: {
      fat_loss: {
        es: 'Inclinación 3-5%, velocidad moderada constante (5-6 km/h) en Zona 2',
        en: 'Incline 3-5%, steady moderate speed (5-6 km/h) in Zone 2',
        pt: 'Inclinação de 3-5%, velocidade moderada constante (5-6 km/h) na Zona 2',
        fr: 'Pente 3-5 %, vitesse modérée constante (5-6 km/h) en Zone 2',
        it: 'Inclinazione 3-5%, velocità moderata costante (5-6 km/h) in Zona 2',
        de: 'Steigung 3-5%, konstante moderate Geschwindigkeit (5-6 km/h) in Zone 2',
        ru: 'Уклон 3-5%, постоянная умеренная скорость (5-6 км/ч) в Зоне 2',
        ja: '傾斜3〜5%、ゾーン2を維持する一定の中速度 (時速5〜6km)'
      },
      endurance: {
        es: 'Trote o caminata rápida continua a ritmo sostenido con 1-2% de inclinación',
        en: 'Continuous jog or brisk walk at sustained pace with 1-2% incline',
        pt: 'Trote ou caminhada rápida contínua em ritmo sustentado a 1-2% de inclinação',
        fr: 'Course ou marche rapide continue à allure soutenue avec 1-2 % de pente',
        it: 'Corsa o camminata veloce continua a ritmo sostenuto con 1-2% di inclinazione',
        de: 'Kontinuierliches Joggen oder schnelles Gehen bei 1-2% Steigung',
        ru: 'Непрерывный легкий бег или быстрая ходьба при уклоне 1-2%',
        ja: '傾斜1〜2%での持続的なジョギングまたは速歩'
      },
      hiit: {
        es: 'Intervalos: 30s carrera intensa / 60s caminata suave de recuperación (8-10 rondas)',
        en: 'Intervals: 30s sprint / 60s slow walk recovery (8-10 rounds)',
        pt: 'Intervalos: 30s corrida intensa / 60s caminhada leve (8-10 voltas)',
        fr: 'Intervalles : 30s course rapide / 60s marche lente (8-10 séries)',
        it: 'Intervalli: 30s corsa veloce / 60s camminata lenta (8-10 round)',
        de: 'Intervalle: 30 Sek. Sprint / 60 Sek. langsames Gehen zur Erholung (8-10 Runden)',
        ru: 'Интервалы: 30 сек спринт / 60 сек медленная ходьба для восстановления (8-10 раундов)',
        ja: 'インターバル: 30秒スプリント / 60秒ゆっくり歩行 (8〜10ラウンド)'
      },
      health_steps: {
        es: 'Caminata suave y regular a velocidad cómoda para acumular pasos sin fatiga',
        en: 'Smooth gentle walk at comfortable speed to bank steps without fatigue',
        pt: 'Caminhada suave e regular em ritmo agradável para somar passos sem fadiga',
        fr: 'Marche douce et régulière à allure tranquille pour accumuler les pas',
        it: 'Camminata leggera e regolare a velocità comoda per accumulare passi',
        de: 'Lockerer und gleichmäßiger Spaziergang bei angenehmem Tempo ohne Ermüdung',
        ru: 'Легкая и размеренная ходьба в удобном темпе для набора шагов',
        ja: '疲労を残さずに歩数を稼ぐ、無理のないペースでのスムーズな歩行'
      }
    },
    stationary_bike: {
      fat_loss: {
        es: 'Pedaleo continuo a cadencia media (70-80 RPM) con resistencia moderada',
        en: 'Continuous spin at moderate cadence (70-80 RPM) and medium resistance',
        pt: 'Pedalada contínua em cadência média (70-80 RPM) com carga moderada',
        fr: 'Pédalage continu à cadence moyenne (70-80 tr/min) et résistance modérée',
        it: 'Pedalata continua a cadenza media (70-80 RPM) con resistenza moderata',
        de: 'Gleichmäßiges Treten bei mittlerer Trittfrequenz (70-80 U/min) und moderatem Widerstand',
        ru: 'Равномерное кручение со средней частотой (70-80 об/мин) и умеренным сопротивлением',
        ja: '中程度の負荷で一定のケイデンス (70〜80 RPM) を維持'
      },
      endurance: {
        es: 'Pedaleo sostenido a ritmo firme con resistencia media-alta constante',
        en: 'Sustained firm cycling with steady medium-high resistance',
        pt: 'Pedalada contínua firme com resistência média-alta estável',
        fr: 'Pédalage soutenu et régulier avec résistance moyenne-élevée continue',
        it: 'Pedalata sostenuta a ritmo deciso con resistenza medio-alta costante',
        de: 'Ausdauerndes Treten in zügigem Tempo mit konstant mittlerem bis hohem Widerstand',
        ru: 'Длительное педалирование в хорошем темпе со стабильным средне-высоким сопротивлением',
        ja: '中〜高負荷で力強く一定のペースを維持する持続走'
      },
      hiit: {
        es: 'Sprints: 20s esfuerzo máximo a alta resistencia / 40s pedaleo muy suave (8-12 rondas)',
        en: 'Sprints: 20s all-out high resistance / 40s easy recovery spin (8-12 rounds)',
        pt: 'Tiros: 20s esforço máximo com carga alta / 40s pedalada leve (8-12 voltas)',
        fr: 'Sprints : 20s effort maximal forte résistance / 40s pédalage doux (8-12 séries)',
        it: 'Sprint: 20s sforzo massimale ad alta resistenza / 40s pedalata lenta (8-12 round)',
        de: 'Sprints: 20 Sek. Vollgas bei hohem Widerstand / 40 Sek. ganz leichtes Treten (8-12 Runden)',
        ru: 'Спринты: 20 сек максимум усилий с высоким сопротивлением / 40 сек легкое кручение (8-12 раундов)',
        ja: 'スプリント: 20秒高負荷全力 / 40秒軽い回転で回復 (8〜12ラウンド)'
      },
      health_steps: {
        es: 'Pedaleo suave y fluido para activación cardiovascular de bajo impacto',
        en: 'Gentle smooth pedaling for low-impact cardiovascular activation',
        pt: 'Pedalada leve e suave para ativação cardiovascular de baixo impacto',
        fr: 'Pédalage doux et fluide pour une activation cardiovasculaire sans impact',
        it: 'Pedalata dolce e fluida per attivazione cardiovascolare a baixo impatto',
        de: 'Sanftes und flüssiges Treten zur gelenkschonenden Herz-Kreislauf-Aktivierung',
        ru: 'Мягкое и плавное педалирование для кардио-активации без ударной нагрузки',
        ja: '関節への負担が少ない、スムーズで軽快なペダリング'
      }
    },
    outdoor_bike: {
      fat_loss: {
        es: 'Recorrido en terreno llano manteniendo cadencia constante y respiración cómoda',
        en: 'Ride on flat terrain maintaining steady cadence and comfortable breathing',
        pt: 'Percurso em terreno plano mantendo cadência estável e respiração controlada',
        fr: 'Sortie sur terrain plat à cadence régulière et respiration fluide',
        it: 'Pedalata su percorso pianeggiante a cadenza costante e respiro regolare',
        de: 'Fahrt auf flacher Strecke bei gleichmäßiger Trittfrequenz und ruhiger Atmung',
        ru: 'Поездка по ровной местности с постоянным каденсом и комфортным дыханием',
        ja: '平坦なコースで一定のケイデンスと安定した呼吸をキープ'
      },
      endurance: {
        es: 'Ruta continua a velocidad ágil y sostenida adaptando los cambios de marcha',
        en: 'Continuous distance ride at sustained brisk speed utilizing gear shifts',
        pt: 'Trajeto contínuo em velocidade ágil e firme adaptando as marchas',
        fr: 'Longue sortie à allure vive et soutenue en adaptant les vitesses',
        it: 'Percorso lungo a velocità sostenuta gestendo bene i rapporti',
        de: 'Kontinuierliche Tour in flottem Tempo mit passendem Einsatz der Schaltung',
        ru: 'Длительный заезд в быстром темпе с грамотным переключением передач',
        ja: '適切なギアチェンジを行いながら、軽快かつ持続的なスピードで走行'
      },
      hiit: {
        es: 'Intervalos: 30s aceleración máxima o subida en cuesta / 60s pedaleo relajado',
        en: 'Intervals: 30s max acceleration or uphill sprint / 60s easy coasting',
        pt: 'Intervalos: 30s arrancada máxima ou subida forte / 60s pedalada suave',
        fr: 'Intervalles : 30s accélération maximale ou côte / 60s pedalage souple',
        it: 'Intervalli: 30s allungo massimale o salita / 60s pedalata rilassata',
        de: 'Intervalle: 30 Sek. Maximalsprint oder Berganstieg / 60 Sek. lockeres Ausrollen',
        ru: 'Интервалы: 30 сек ускорение или подъем в горку / 60 сек спокойное кручение',
        ja: 'インターバル: 30秒全力ダッシュまたは坂道登坂 / 60秒流し走行'
      },
      health_steps: {
        es: 'Paseo recreativo en bicicleta al aire libre a ritmo suave y relajado',
        en: 'Leisurely outdoor bike ride at an easy and pleasant pace',
        pt: 'Passeio recreativo de bicicleta ao ar livre em ritmo tranquilo',
        fr: 'Balade récréative à vélo en extérieur à allure douce et agréable',
        it: 'Giro ricreativo in bicicletta all\'aperto a passo tranquillo',
        de: 'Gemütliche Fahrradtour im Freien in entspanntem und ruhigem Tempo',
        ru: 'Приятная велосипедная прогулка на свежем воздухе в легком темпе',
        ja: '屋外での心地よくリラックスしたサイクリング'
      }
    },
    elliptical: {
      fat_loss: {
        es: 'Zancada continua a resistencia moderada y ritmo parejo de bajo impacto',
        en: 'Continuous steady stride at moderate resistance with low joint stress',
        pt: 'Passada contínua com carga moderada e ritmo constante de baixo impacto',
        fr: 'Foulée continue à résistance modérée et cadence régulière sans chocs',
        it: 'Passo continuo a resistenza moderata e ritmo costante a basso impatto',
        de: 'Gleichmäßige Bewegung bei moderatem Widerstand und gelenkschonendem Rhythmus',
        ru: 'Непрерывный шаг с умеренным сопротивлением и низким воздействием на суставы',
        ja: '関節に優しい中程度の負荷で一定のリズムを刻むストライド'
      },
      endurance: {
        es: 'Cadencia sostenida activando tanto el tren inferior como el empuje de brazos',
        en: 'Sustained firm cadence actively pushing and pulling with upper body',
        pt: 'Cadência firme sustentada ativando membros inferiores e empurrando braços',
        fr: 'Cadence soutenue en sollicitant activement le haut et le bas du corps',
        it: 'Cadenza sostenuta coordinando spinta delle gambe e braccia',
        de: 'Dauerhafte Kadenz unter aktivem Armeinsatz für Ober- und Unterkörper',
        ru: 'Уверенный темп с активной работой ног и выталкиванием рукояток руками',
        ja: '脚の踏み込みと腕の押し引きを連動させた持続的なペース'
      },
      hiit: {
        es: 'Intervalos: 30s cadencia máxima con resistencia / 60s pedaleo suave (8-10 rondas)',
        en: 'Intervals: 30s max stride speed with resistance / 60s easy glide (8-10 rounds)',
        pt: 'Intervalos: 30s velocidade máxima com carga / 60s passada lenta (8-10 voltas)',
        fr: 'Intervalles : 30s cadence maximale avec résistance / 60s foulée lente (8-10 séries)',
        it: 'Intervalli: 30s cadenza massima con resistenza / 60s passo lento (8-10 round)',
        de: 'Intervalle: 30 Sek. maximales Tempo mit Widerstand / 60 Sek. lockere Bewegung (8-10 Runden)',
        ru: 'Интервалы: 30 сек максимальная скорость под нагрузкой / 60 сек легкий шаг (8-10 раундов)',
        ja: 'インターバル: 30秒負荷をかけた最大スピード / 60秒ゆったりストライド (8〜10ラウンド)'
      },
      health_steps: {
        es: 'Sesión suave y continua para favorecer la movilidad y quemar calorías sin impacto',
        en: 'Gentle continuous glide promoting mobility and joint-friendly calorie burn',
        pt: 'Sessão leve e contínua promovendo mobilidade e gasto calórico sem impacto',
        fr: 'Séance douce et continue pour stimuler la mobilité sans contrainte articulaire',
        it: 'Sessione dolce e continua per mobilità e consumo energetico a basso impatto',
        de: 'Sanfte und kontinuierliche Einheit zur Förderung der Mobilität ohne Stoßbelastung',
        ru: 'Плавная непрерывная сессия для подвижности и сжигания калорий без ударов',
        ja: '衝撃なく可動域を広げ消費カロリーを高めるスムーズなセッション'
      }
    },
    stairmaster: {
      fat_loss: {
        es: 'Subida a ritmo constante y parejo manteniendo la espalda erguida (sin apoyarse)',
        en: 'Steady climbing pace maintaining upright posture without leaning on rails',
        pt: 'Subida em ritmo constante mantendo postura ereta (sem apoiar peso nos braços)',
        fr: 'Montée régulière et constante en gardant le dos bien droit sans appui excessif',
        it: 'Salita a ritmo costante con schiena dritta senza appoggiarsi ai mancorrenti',
        de: 'Gleichmäßiges Steigen bei aufrechter Haltung (ohne Abstützen auf den Griffen)',
        ru: 'Подъем в постоянном темпе с прямой спиной (не опираясь руками на поручни)',
        ja: '手すりに寄りかからず背筋を伸ばした状態での一定ペースの昇降'
      },
      endurance: {
        es: 'Subida continua a ritmo medio sostenido exigiendo piernas y sistema aeróbico',
        en: 'Continuous climbing at challenging medium pace pushing legs and lungs',
        pt: 'Subida contínua em ritmo médio sustentado exigindo pernas e fôlego',
        fr: 'Montée continue à rythme moyen soutenu sollicitant cuisses et souffle',
        it: 'Salita continua a velocità media sostenuta impegnativa per gambe e fiato',
        de: 'Kontinuierliches Steigen in forderndem mittlerem Tempo für Beine und Ausdauer',
        ru: 'Непрерывный подъем в хорошем среднем темпе для нагрузки на ноги и легкие',
        ja: '脚力と心肺機能をしっかり刺激する持続的な中〜高速昇降'
      },
      hiit: {
        es: 'Intervalos: 30s velocidad rápida (o de 2 en 2 escalones) / 60s subida lenta de recuperación',
        en: 'Intervals: 30s fast steps (or double steps) / 60s slow stepping recovery',
        pt: 'Intervalos: 30s subida rápida (ou de 2 em 2 degraus) / 60s passo lento',
        fr: 'Intervalles : 30s montée rapide (ou 2 par 2) / 60s pas lents de récupération',
        it: 'Intervalli: 30s salita rapida (o a 2 a 2 gradini) / 60s passo lento di recupero',
        de: 'Intervalle: 30 Sek. schnelles Steigen (oder 2 Stufen auf einmal) / 60 Sek. langsames Steigen',
        ru: 'Интервалы: 30 сек быстрое шагание (или через ступеньку) / 60 сек медленный шаг',
        ja: 'インターバル: 30秒素早い昇降（または2段飛ばし）/ 60秒ゆっくり昇降で回復'
      },
      health_steps: {
        es: 'Subida suave y controlada para sumar escalones y fortalecer glúteos y piernas',
        en: 'Gentle controlled stepping to build vertical steps and strengthen legs',
        pt: 'Subida suave e controlada somando degraus e ativando pernas e glúteos',
        fr: 'Montée douce et contrôlée pour accumuler les marches et tonifier les jambes',
        it: 'Salita leggera e controllata per sommare gradini e tonificare le gambe',
        de: 'Ruhiges und kontrolliertes Treppensteigen zur Stärkung von Beinen und Gesäß',
        ru: 'Спокойный контролируемый подъем для набора ступеней и тонуса ног',
        ja: '段数を積み重ね、臀部と脚を引き締めるコントロールされた軽やかな昇降'
      }
    },
    rowing_machine: {
      fat_loss: {
        es: 'Paladas largas y rítmicas (20-22 SPM) con empuje potente de piernas y ritmo constante',
        en: 'Long rhythmic strokes (20-22 SPM) with strong leg drive at steady pace',
        pt: 'Remadas longas e ritmadas (20-22 SPM) com empurrão firme de pernas e ritmo constante',
        fr: 'Coups amples et rythmés (20-22 SPM) avec poussée puissante des jambes',
        it: 'Palate lunghe e ritmiche (20-22 SPM) con spinta decisa delle gambe e ritmo costante',
        de: 'Lange rhythmische Züge (20-22 SPM) mit kraftvollem Beinstoß bei konstantem Tempo',
        ru: 'Длинные ритмичные гребки (20-22 гр/мин) с мощным толчком ног и стабильным темпом',
        ja: '強い脚の蹴り出しと一定のペースによる長いリズミカルなストローク (20〜22 SPM)'
      },
      endurance: {
        es: 'Ritmo sostenido y continuo (24-26 SPM) con respiración controlada y cadencia firme',
        en: 'Sustained continuous stroke (24-26 SPM) with controlled breathing and firm cadence',
        pt: 'Remada contínua sustentada (24-26 SPM) com respiração firme e cadência constante',
        fr: 'Cadence soutenue et continue (24-26 SPM) avec souffle maîtrisé et allure ferme',
        it: 'Vogata continua e sostenuta (24-26 SPM) a respirazione controllata e cadenza salda',
        de: 'Dauerhafter und gleichmäßiger Rhythmus (24-26 SPM) mit kontrollierter Atmung',
        ru: 'Стабильный непрерывный ритм (24-26 гр/мин) с контролируемым дыханием',
        ja: '呼吸をコントロールしながら力強いリズムを刻む持続ストローク (24〜26 SPM)'
      },
      hiit: {
        es: 'Intervalos: 250m a máxima potencia / 45s remo suave de recuperación (6-8 rondas)',
        en: 'Intervals: 250m all-out sprint / 45s paddle recovery (6-8 rounds)',
        pt: 'Intervalos: 250m potência máxima / 45s remada leve de recuperação (6-8 voltas)',
        fr: 'Intervalles : 250m sprint maximal / 45s rame douce de récupération (6-8 séries)',
        it: 'Intervalli: 250m sprint a tutta / 45s vogata leggera di recupero (6-8 round)',
        de: 'Intervalle: 250m All-Out-Sprint / 45 Sek. ganz leichtes Paddeln (6-8 Runden)',
        ru: 'Интервалы: 250м спринт на максимальной мощности / 45 сек легкая гребля (6-8 раундов)',
        ja: 'インターバル: 250m全力スプリント / 45秒流し漕ぎ (6〜8ラウンド)'
      },
      health_steps: {
        es: 'Remo suave y relajado trabajando postura, espalda y piernas sin sobrecarga',
        en: 'Gentle relaxed rowing focusing on posture, back, and leg activation',
        pt: 'Remada suave e relaxada ativando postura, costas e pernas sem sobrecarga',
        fr: 'Rame douce et détendue favorisant la posture et le gainage en douceur',
        it: 'Vogata leggera e rilassata per curare postura, dorso e gambe senza sforzo',
        de: 'Sanftes und entspanntes Rudern für Haltung, Rücken und Beine ohne Überlastung',
        ru: 'Легкая расслабленная гребля для осанки, спины и ног без перегрузок',
        ja: '過度な負荷をかけずに姿勢、背中、脚を意識したリラックスしたローイング'
      }
    },
    jump_rope: {
      fat_loss: {
        es: 'Saltos continuos a ritmo moderado con descansos de 30s cada 2-3 minutos de salto',
        en: 'Continuous steady jumping with 30s rest every 2-3 minutes of skipping',
        pt: 'Saltos contínuos em ritmo moderado com pausas de 30s a cada 2-3 minutos',
        fr: 'Sauts réguliers à cadence modérée avec pauses de 30s toutes les 2-3 minutes',
        it: 'Saltelli continui a ritmo moderato con pause di 30s ogni 2-3 minuti',
        de: 'Kontinuierliches Springen bei moderatem Tempo mit 30 Sek. Pause alle 2-3 Minuten',
        ru: 'Прыжки в умеренном темпе с 30-секундным отдыхом каждые 2-3 минуты',
        ja: '2〜3分跳ぶごとに30秒の休憩を挟む、中強度の連続ジャンプ'
      },
      endurance: {
        es: 'Rondas continuas de 3 min saltando sin parar / 1 min descanso activo caminando',
        en: 'Rounds of 3 min continuous skipping / 1 min active walking rest',
        pt: 'Rounds de 3 min pulando continuamente / 1 min descanso ativo caminhando',
        fr: 'Rounds de 3 min de saut continu / 1 min repos actif en marchant',
        it: 'Round di 3 min di salto continuo / 1 min riposo attivo camminando',
        de: 'Runden von 3 Min. ununterbrochenem Springen / 1 Min. aktive Gehpause',
        ru: 'Раунды по 3 мин непрерывных прыжков / 1 мин активного отдыха шагом',
        ja: '3分間連続ジャンプ / 1分間ウォーキングのアクティブレストを繰り返す'
      },
      hiit: {
        es: 'Tabata o intervalos: 20s máxima velocidad o dobles / 10s descanso total (8 rondas)',
        en: 'Tabata / intervals: 20s max speed or double-unders / 10s rest (8 rounds)',
        pt: 'Tabata ou tiros: 20s velocidade máxima ou saltos duplos / 10s descanso (8 voltas)',
        fr: 'Tabata / fractionné : 20s vitesse maximale ou double-unders / 10s repos (8 séries)',
        it: 'Tabata o intervalli: 20s velocità massima o doppi salti / 10s riposo (8 round)',
        de: 'Tabata / Intervalle: 20 Sek. Höchstgeschwindigkeit oder Double-Unders / 10 Sek. Pause (8 Runden)',
        ru: 'Табата / интервалы: 20 сек максимум скорости или двойные прыжки / 10 сек отдых (8 раундов)',
        ja: 'タバタ / インターバル: 20秒最高速または二重跳び / 10秒完全休息 (8ラウンド)'
      },
      health_steps: {
        es: 'Series cortas de 50-100 saltos suaves alternadas con caminata en el lugar',
        en: 'Short sets of 50-100 gentle skips alternated with marching in place',
        pt: 'Séries curtas de 50-100 saltos leves alternadas com caminhada no lugar',
        fr: 'Petites séries de 50-100 sauts doux alternées avec marche sur place',
        it: 'Serie brevi di 50-100 saltelli leggeri alternate a marcia sul posto',
        de: 'Kurze Serien von 50-100 leichten Sprüngen abgewechselt mit Gehen am Platz',
        ru: 'Короткие серии по 50-100 легких прыжков с чередованием шагов на месте',
        ja: '足踏みと交互に行う50〜100回の軽やかなショートジャンプ'
      }
    }
  };

  /* ---------- constructor dinámico de detalles de cardio ---------- */
  // Los ids cycling/running se mantienen solo para sesiones históricas.
  var CARDIO_DETAIL_GROUP_BY_ACTIVITY = {
    treadmill: 'treadmill',
    stationary_bike: 'bike',
    elliptical: 'level',
    stairmaster: 'level',
    rowing_machine: 'rower',
    outdoor_walk: 'terrain',
    outdoor_bike: 'terrain',
    jump_rope: 'terrain',
    swimming: 'alternative',
    cycling: 'alternative',
    running: 'terrain',
    boxing: 'alternative',
    calisthenics: 'alternative',
    yoga: 'alternative',
    team_sports: 'alternative',
    custom: 'alternative',
    otro: 'terrain'
  };

  function speedOptions() {
    var out = [];
    for (var v = 3; v <= 16; v++) out.push([String(v), v + ' km/h']);
    return out;
  }

  var SPEED_OPTIONS = speedOptions();

  // Cada grupo define los controles táctiles que se muestran al elegir una máquina.
  // `default` es el valor inicial; `requires` oculta el control si no aplica.
  var CARDIO_DETAIL_FIELDS = {
    treadmill: [
      { id: 'cdIncline', options: [['flat', 'cdInclineFlat'], ['low', 'cdInclineLow'], ['mid', 'cdInclineMid'], ['high', 'cdInclineHigh']], 'default': 'low' },
      { id: 'cdMode', options: [['continuous', 'cdModeContinuous'], ['intervals', 'cdModeIntervals']], 'default': 'continuous' },
      { id: 'cdSpeedBase', options: SPEED_OPTIONS, 'default': '5' },
      { id: 'cdSpeedPeak', options: SPEED_OPTIONS, 'default': '10', requires: 'cdMode:intervals' }
    ],
    bike: [
      { id: 'cdResistance', options: [['light', 'cdResLight'], ['moderate', 'cdResModerate'], ['heavy', 'cdResHeavy'], ['climb', 'cdResClimb']], 'default': 'moderate' },
      { id: 'cdBikeMode', options: [['constant', 'cdBikeModeConstant'], ['intervals', 'cdBikeModeIntervals']], 'default': 'constant' }
    ],
    level: [
      { id: 'cdLevel', options: [['soft', 'cdLevelSoft'], ['moderate', 'cdLevelModerate'], ['intense', 'cdLevelIntense'], ['max', 'cdLevelMax']], 'default': 'moderate' },
      { id: 'cdRhythm', options: [['constant', 'cdRhythmConstant'], ['intervals', 'cdRhythmIntervals']], 'default': 'constant' }
    ],
    rower: [
      { id: 'cdDamper', options: [['low', 'cdDamper1'], ['mid', 'cdDamper2'], ['high', 'cdDamper3']], 'default': 'mid' },
      { id: 'cdRowerFocus', options: [['continuous', 'cdRowerContinuous'], ['intervals', 'cdRowerIntervals']], 'default': 'continuous' }
    ],
    terrain: [
      { id: 'cdTerrain', options: [['flat', 'cdTerrainFlat'], ['hill', 'cdTerrainHill'], ['fast', 'cdTerrainFast'], ['easy', 'cdTerrainEasy']], 'default': 'flat' }
    ],
    // Las actividades alternativas usan el campo libre de distancia/vueltas.
    alternative: []
  };

  // Guarda la última elección de cada control aunque se cambie de máquina.
  var detailState = {};

  var cardioConfig = {
    goal: 'fat_loss',
    equipment: CARDIO_PRESETS.all.slice()
  };

  function loadCardioConfig() {
    if (Storage.loadCardioConfig) {
      Storage.loadCardioConfig(cardioConfig, CARDIO_GOALS);
      cardioConfig.equipment = normalizeCardioEquipment(cardioConfig.equipment);
      return;
    }
    try {
      var g = JSON.parse(localStorage.getItem(LS_CARDIO_CONFIG));
      if (g && typeof g === 'object') {
        if (g.goal && CARDIO_GOALS[g.goal]) cardioConfig.goal = g.goal;
        if (Array.isArray(g.equipment) && g.equipment.length) cardioConfig.equipment = g.equipment;
        ['plan', 'mode', 'enabled'].forEach(function (k) { delete cardioConfig[k]; });
        delete cardioConfig.days;
        if (typeof g.plan === 'string') cardioConfig.plan = g.plan;
        if (typeof g.mode === 'string') cardioConfig.mode = g.mode;
        if (typeof g.enabled === 'boolean') cardioConfig.enabled = g.enabled;
        if (g.days != null) cardioConfig.days = g.days;
      }
    } catch (e) {}
    cardioConfig.equipment = normalizeCardioEquipment(cardioConfig.equipment);
  }

  function saveCardioConfig() {
    if (Storage.saveCardioConfig) {
      Storage.saveCardioConfig(cardioConfig);
      return;
    }
    try {
      localStorage.setItem(LS_CARDIO_CONFIG, JSON.stringify(cardioConfig));
    } catch (e) {}
  }

  function getCardioEquipmentName(id, lang) {
    if (id === 'otro') return t('optOtherCardio');
    if (id === 'running') return t('cardioDiscRunning');
    id = CARDIO_LEGACY_ID_MAP[id] || id;
    var item = CARDIO_EQUIPMENT_INFO.find(function (it) { return it.id === id; });
    if (item) return t(item.i18nKey);
    return id;
  }

  function getCardioGoalName(goalKey) {
    var dict = (I18N[curLang] || I18N.es).cardioGoalNames || {};
    return dict[goalKey] || (I18N.es.cardioGoalNames || {})[goalKey] || goalKey;
  }

  function getIntensityLabel(val) {
    if (val === 'suave') return t('intensityLow');
    if (val === 'alta') return t('intensityHigh');
    return t('intensityMedium');
  }

  // Etapa 2: nombre legible de la actividad (incluida la personalizada).
  function getActivityName(actId, values) {
    var v = values || {};
    if (v.activityName) return String(v.activityName);
    return getCardioEquipmentName(actId, curLang);
  }

  function syncCardioCustomField() {
    var sel = $('cardioActivity');
    var isCustom = !!(sel && sel.value === 'custom');
    if ($('cardioCustomWrap')) $('cardioCustomWrap').hidden = !isCustom;
    if ($('cardioCustomNameWrap')) $('cardioCustomNameWrap').hidden = !isCustom;
    if (isCustom && $('cardioCustomName') && $('cardioCustomActivity') && !$('cardioCustomName').value && $('cardioCustomActivity').value) $('cardioCustomName').value = $('cardioCustomActivity').value;
  }

  // Último peso corporal registrado, convertido a kg, para estimar calorías.
  function getBodyWeightKg() {
    var list = measuresAsc();
    for (var i = list.length - 1; i >= 0; i--) {
      var rec = list[i] && list[i].v;
      var value = rec && num(rec.weight);
      if (value > 0) return convertMeasure(value, MEASURE_FIELDS[0], rec.unit || 'kg', 'kg');
    }
    return 0;
  }

  function estimateKcal(actId, minutes, intensity) {
    var kg = getBodyWeightKg();
    var mins = Math.max(0, num(minutes));
    if (!kg || !mins) return { kcal: 0, kg: kg };
    var met = ACTIVITY_MET[actId] || 5;
    var factor = INTENSITY_MET_FACTOR[intensity] || 1;
    return { kcal: Math.round(met * factor * kg * (mins / 60)), kg: kg };
  }

  function updateKcalEstimate() {
    var el = $('kcalEstimate');
    var sel = $('cardioActivity');
    var kcalInput = $('kcal');
    var est = estimateKcal(sel ? sel.value : '', $('minutes') ? $('minutes').value : 0,
      $('cardioIntensity') ? $('cardioIntensity').value : 'moderada');
    if (kcalInput && kcalInput.dataset.auto !== 'manual' && est.kcal > 0) kcalInput.value = est.kcal;
    var text = '';
    if (!est.kg) text = t('kcalEstimateNoWeight');
    else if (est.kcal > 0) text = t('kcalEstimate').replace('{kcal}', fmt(est.kcal, 0)).replace('{kg}', fmt(est.kg, 1));
    if (el) { el.textContent = text; el.hidden = !text; }
  }

  function getCardioProtocolText(equipId, goalKey, lang) {
    var equipProto = CARDIO_PROTOCOLS[equipId === 'running' ? 'treadmill' : equipId];
    if (!equipProto) return '';
    var goalProto = equipProto[goalKey] || equipProto.fat_loss;
    if (!goalProto) return '';
    return goalProto[lang] || goalProto.es || '';
  }

  function getDetailGroup(actId) {
    return CARDIO_DETAIL_GROUP_BY_ACTIVITY[actId] || 'terrain';
  }

  function findDetailField(id) {
    for (var group in CARDIO_DETAIL_FIELDS) {
      if (!CARDIO_DETAIL_FIELDS.hasOwnProperty(group)) continue;
      var fields = CARDIO_DETAIL_FIELDS[group];
      for (var i = 0; i < fields.length; i++) {
        if (fields[i].id === id) return fields[i];
      }
    }
    return null;
  }

  function getDetailValue(id) {
    var el = $(id);
    if (el && el.value) return el.value;
    if (detailState[id]) return detailState[id];
    var field = findDetailField(id);
    return field ? field['default'] : '';
  }

  function detailOptionLabel(fieldId, value) {
    var field = findDetailField(fieldId);
    if (!field) return '';
    for (var i = 0; i < field.options.length; i++) {
      if (field.options[i][0] === value) return field.options[i][1];
    }
    return '';
  }

  function isDetailFieldVisible(field, values) {
    if (!field.requires) return true;
    var p = field.requires.split(':');
    return values[p[0]] === p[1];
  }

  function renderCardioDetailBuilder() {
    var box = $('cardioDetailBuilder');
    if (!box) return;
    var actId = $('cardioActivity') ? $('cardioActivity').value : '';
    var group = getDetailGroup(actId);
    var fields = CARDIO_DETAIL_FIELDS[group] || [];
    var values = {};
    fields.forEach(function (f) { values[f.id] = getDetailValue(f.id); });

    var controls = fields.map(function (f) {
      var opts = f.options.map(function (o) {
        var isSel = (o[0] === values[f.id]) ? ' selected' : '';
        var i18n = o[1].indexOf('cd') === 0 ? ' data-i18n="' + esc(o[1]) + '"' : '';
        return '<option value="' + esc(o[0]) + '"' + i18n + isSel + '>' + esc(t(o[1])) + '</option>';
      }).join('');
      var visible = isDetailFieldVisible(f, values);
      return '<label class="detail-field" id="' + esc(f.id) + 'Field"' + (visible ? '' : ' hidden') + '>' +
        '<span data-i18n="' + esc(f.id) + '">' + esc(t(f.id)) + '</span>' +
        '<select id="' + esc(f.id) + '">' + opts + '</select></label>';
    }).join('');

    box.innerHTML = '<div class="builder-title" data-i18n="cdBuilderTitle">' + esc(t('cdBuilderTitle')) + '</div>' +
      '<div class="builder-grid">' + controls + '</div>';
    updateCardioDetailPreview();
  }

  function collectDetailValues() {
    var vals = {};
    var group = getDetailGroup($('cardioActivity') ? $('cardioActivity').value : '');
    (CARDIO_DETAIL_FIELDS[group] || []).forEach(function (f) {
      vals[f.id] = getDetailValue(f.id);
      detailState[f.id] = vals[f.id];
    });
    // Etapa 2: distancia/vueltas/series y nombre de actividad personalizada.
    vals.activityDistance = $('cardioLaps') ? $('cardioLaps').value.trim() : '';
    vals.activityName = ($('cardioActivity') && $('cardioActivity').value === 'custom' && $('cardioCustomActivity')) ?
      $('cardioCustomActivity').value.trim() : '';
    return vals;
  }

  function composeCardioDetail(actId, values, lang) {
    var group = getDetailGroup(actId);
    var name = getActivityName(actId, values);
    var parts = [];
    var v = values || {};

    if (group === 'alternative') {
      if (v.activityDistance) parts.push(v.activityDistance);
      return name + (parts.length ? ': ' + parts.join(' · ') : '');
    }
    if (group === 'treadmill') {
      parts.push(t('cdIncline') + ' ' + t(detailOptionLabel('cdIncline', v.cdIncline)));
      if (v.cdMode === 'intervals') {
        parts.push(t('cdModeIntervals') + ' ' + v.cdSpeedBase + ' km/h → ' + v.cdSpeedPeak + ' km/h');
      } else {
        parts.push(t('cdModeContinuous') + ' ' + v.cdSpeedBase + ' km/h');
      }
    } else if (group === 'bike') {
      parts.push(t('cdResistance') + ' ' + t(detailOptionLabel('cdResistance', v.cdResistance)));
      parts.push(t(detailOptionLabel('cdBikeMode', v.cdBikeMode)));
    } else if (group === 'level') {
      parts.push(t('cdLevel') + ' ' + t(detailOptionLabel('cdLevel', v.cdLevel)));
      parts.push(t(detailOptionLabel('cdRhythm', v.cdRhythm)));
    } else if (group === 'rower') {
      parts.push(t('cdDamper') + ' ' + t(detailOptionLabel('cdDamper', v.cdDamper)));
      parts.push(t(detailOptionLabel('cdRowerFocus', v.cdRowerFocus)));
    } else {
      parts.push(t('cdTerrain') + ' ' + t(detailOptionLabel('cdTerrain', v.cdTerrain)));
    }

    return name + ': ' + parts.filter(Boolean).join(' · ');
  }

  function updateCardioDetailPreview() {
    var preview = $('cardioDetailPreview');
    if (!preview) return;
    var actSel = $('cardioActivity');
    if (!actSel || !actSel.value) { preview.hidden = true; return; }
    preview.textContent = composeCardioDetail(actSel.value, collectDetailValues(), curLang);
    preview.hidden = false;
  }

  function applyCardioDetailState(state) {
    detailState = {};
    if (state && state.values && typeof state.values === 'object') {
      Object.keys(state.values).forEach(function (k) { detailState[k] = state.values[k]; });
    }
    renderCardioDetailBuilder();
  }

  var routineConfig = {
    goal: 'hypertrophy',
    split: 'current',
    equipment: EQUIP_PRESETS.all.slice()
  };

  function loadConfig() {
    if (Storage.loadConfig) {
      Storage.loadConfig(routineConfig, GOALS, SPLIT_DAYS);
      return;
    }
    try {
      var g = JSON.parse(localStorage.getItem(LS_CONFIG));
      if (g && typeof g === 'object') {
        if (g.goal && GOALS[g.goal]) routineConfig.goal = g.goal;
        if (g.split && SPLIT_DAYS[g.split]) routineConfig.split = g.split;
        if (Array.isArray(g.equipment) && g.equipment.length) routineConfig.equipment = g.equipment;
      }
    } catch (e) {}
  }

  function saveConfig() {
    if (Storage.saveConfig) {
      Storage.saveConfig(routineConfig);
      return;
    }
    try {
      localStorage.setItem(LS_CONFIG, JSON.stringify(routineConfig));
    } catch (e) {}
  }

  function isExerciseAvailable(key, activeEquip) {
    var item = EX_NAME_MAP[key];
    if (!item) return true;
    if (!item.equipment || !item.equipment.length) return true;
    for (var i = 0; i < item.equipment.length; i++) {
      if (activeEquip.indexOf(item.equipment[i]) < 0) return false;
    }
    return true;
  }

  function getDayExercises(splitKey, dayKey, activeEquip, goalKey) {
    var candidates = (SPLIT_CANDIDATES[splitKey] && SPLIT_CANDIDATES[splitKey][dayKey]) || [];
    var goalDef = GOALS[goalKey] || GOALS.hypertrophy;
    var result = [];
    var chosen = {};

    candidates.forEach(function (slot) {
      var picked = null;
      var ordered = orderExerciseCandidates(slot, goalKey);
      for (var i = 0; i < ordered.length; i++) {
        var k = ordered[i];
        if (!chosen[k] && isExerciseAvailable(k, activeEquip)) {
          picked = k;
          break;
        }
      }
      if (picked) {
        chosen[picked] = true;
        var exObj = EX_NAME_MAP[picked];
        var setsReps = goalDef.setsStr;
        if (picked === 'plank') setsReps = '3 × 30-60s';
        result.push({
          key: picked,
          setsReps: setsReps,
          perSide: exObj ? !!exObj.perSide : false
        });
      }
    });

    return result;
  }

  // Sesiones cuyo nombre puede confundirse con el de otra división (por
  // ejemplo "Piernas A" de PPL frente a "Pierna A" de Torso/Pierna). Se
  // muestran con el sufijo de su división para que el selector del Plan
  // semanal no tenga etiquetas repetidas ni ambiguas:
  //   "Tirón B · Rutina en Casa", "Piernas A · PPL",
  //   "Torso A · Torso/Pierna", "Pierna A · Torso/Pierna",
  //   "Torso B · Torso/Pierna" y "Pierna B · Torso/Pierna".
  var SESSION_SPLIT_LABEL_DAYS = {
    current: [4],
    ppl: [2],
    upper_lower: [0, 1, 3, 4]
  };

  function sessionQualifiedName(splitKey, dayKey, name) {
    var base = String(name == null ? '' : name).trim();
    if (!base) return '';
    var days = SESSION_SPLIT_LABEL_DAYS[splitKey];
    if (!days || days.indexOf(Number(dayKey)) < 0) return base;
    var splitName = getSplitName(splitKey);
    if (!splitName || splitName === splitKey) return base;
    var suffix = ' · ' + splitName;
    if (base.slice(-suffix.length) === suffix) return base;
    return base + suffix;
  }

  function getSplitSessionInfo(splitKey, dayKey) {
    var dict = (I18N[curLang] || I18N.es).splitSessions || {};
    var splitDict = dict[splitKey] || ((I18N.es.splitSessions || {})[splitKey] || {});
    var sess = splitDict[dayKey];
    if (sess) return sess;
    var fallbackRoutines = (I18N[curLang] || I18N.es).routines || {};
    return fallbackRoutines[dayKey] || { name: '', sub: '' };
  }

  function getSplitName(splitKey) {
    var names = (I18N[curLang] || I18N.es).splitNames || {};
    return names[splitKey] || splitKey;
  }

  function getGoalName(goalKey) {
    var names = (I18N[curLang] || I18N.es).goalNames || {};
    return names[goalKey] || goalKey;
  }

  function getEquipmentName(id) {
    var item = EQUIPMENT_INFO.find(function (it) { return it.id === id; });
    return item ? t(item.i18nKey) : id;
  }

  function getMuscleName(m) {
    var muscles = (I18N[curLang] || I18N.es).muscles || {};
    return muscles[m] || (I18N.es.muscles || {})[m] || m;
  }

  function $(id) { return document.getElementById(id); }
  function pad(n) { return n < 10 ? '0' + n : '' + n; }
  function iso(d) { return d.getFullYear() + '-' + pad(d.getMonth() + 1) + '-' + pad(d.getDate()); }
  function parse(s) { var p = s.split('-'); return new Date(+p[0], +p[1] - 1, +p[2], 12); }
  function today() { var d = new Date(); d.setHours(12, 0, 0, 0); return d; }
  function addDays(d, n) { var x = new Date(d); x.setDate(x.getDate() + n); return x; }
  function dow(d) { return (d.getDay() + 6) % 7; } // lunes = 0
  function esc(s) { var d = document.createElement('div'); d.textContent = s == null ? '' : String(s); return d.innerHTML; }
  function num(v) { var n = parseFloat(v); return isNaN(n) ? 0 : n; }
  function tile(v, label, note) {
    return '<div class="stat"><b>' + v + '</b><span>' + label + '</span>' +
      (note ? '<em class="stat-note">' + esc(note) + '</em>' : '') + '</div>';
  }
  function say(id, t, err) { var m = $(id); if (m) { m.textContent = t || ''; m.className = 'msg' + (err ? ' err' : ''); } }
  function did(s) { return !!(days[s] && days[s].exercised); }

  // Un día puede estar entrenado por cardio, por pesas o por ambos. El estado
  // de pesas se guarda en el registro del día (`weightsDone`) y, para copias
  // antiguas sin esa marca, se deduce de las series registradas en `lifts`.
  function liftsOnDate(dateIso) {
    if (!dateIso) return [];
    if (Storage.getLiftsByDate) return Storage.getLiftsByDate(lifts, dateIso) || [];
    var out = [];
    Object.keys(lifts || {}).forEach(function (id) {
      var v = lifts[id];
      if (v && v.date === dateIso) out.push({ id: id, v: v });
    });
    return out;
  }

  function cardioDoneOn(dateIso) {
    return !!(dateIso && days[dateIso] && days[dateIso].exercised);
  }

  function weightsDoneOn(dateIso) {
    var record = dateIso ? days[dateIso] : null;
    // Una marca automática solo es válida si TODOS los ejercicios planificados
    // siguen registrados. Las marcas manuales del usuario se respetan siempre.
    if (record && record.weightsDone === true && record.weightsDoneAuto) {
      var autoPlan = getWeightsPlanForDate(dateIso);
      if (autoPlan && autoPlan.exercises.length) return allPlannedWeightsDone(dateIso, autoPlan);
    }
    if (record && typeof record.weightsDone === 'boolean') return record.weightsDone;
    var plan = getWeightsPlanForDate(dateIso);
    if (plan && plan.exercises && plan.exercises.length) {
      return allPlannedWeightsDone(dateIso, plan);
    }
    return liftsOnDate(dateIso).length > 0;
  }

  function trainingKindsFor(dateIso) {
    return { cardio: cardioDoneOn(dateIso), weights: weightsDoneOn(dateIso) };
  }

  function isTrainedDate(dateIso) {
    var kinds = trainingKindsFor(dateIso);
    return kinds.cardio || kinds.weights;
  }

  function kindLabelFor(kinds) {
    if (kinds.cardio && kinds.weights) return t('kindBoth');
    if (kinds.cardio) return t('tabCardio');
    if (kinds.weights) return t('tabWeights');
    return '';
  }

  function kindClassFor(kinds) {
    if (kinds.cardio && kinds.weights) return 'both';
    if (kinds.cardio) return 'cardio';
    if (kinds.weights) return 'weights';
    return '';
  }

  function collectTrainedDates() {
    var set = {};
    Object.keys(days || {}).forEach(function (date) {
      if (isTrainedDate(date)) set[date] = true;
    });
    Object.keys(lifts || {}).forEach(function (id) {
      var v = lifts[id];
      var date = v && (v.date || '');
      if (date && isTrainedDate(date)) set[date] = true;
    });
    return Object.keys(set).sort();
  }

  // Un día programado como descanso (sin pesas y sin cardio) mantiene la
  // racha mientras sea uno de los primeros 3 descansos de su semana calendario
  // (lunes a domingo). El cuarto descanso ya no hace de puente y la corta.
  function planRestOnDate(dateIso) {
    var entry = resolvePlanEntry(dateIso);
    return !!(entry && entry.mode === 'rest');
  }

  function restDayBridgesStreak(dateIso, cache) {
    var base = parse(dateIso);
    var weekStart = iso(addDays(base, -dow(base)));
    if (cache && cache[weekStart]) return (cache[weekStart][dateIso] || 0) <= 3;
    var ordinals = {};
    var count = 0;
    var monday = parse(weekStart);
    for (var i = 0; i < 7; i++) {
      var d = iso(addDays(monday, i));
      if (planRestOnDate(d)) ordinals[d] = ++count;
    }
    if (cache) cache[weekStart] = ordinals;
    return (ordinals[dateIso] || 0) <= 3;
  }

  function computeStreakStats() {
    var trainedDates = collectTrainedDates();
    var ts = todayIso();
    if (!trainedDates.length) return { current: 0, best: 0 };

    var earliest = trainedDates[0];
    var cache = {};
    var current = 0;
    var cursor = today();
    // Si hoy toca entrenar y todavía no se completó, la racha se evalúa desde
    // ayer: el día en curso aún no cuenta como entrenamiento perdido.
    if (!isTrainedDate(ts) && !planRestOnDate(ts)) cursor = addDays(cursor, -1);

    for (var guard = 0; guard < 7300; guard++) {
      var cs = iso(cursor);
      if (cs < earliest) break;
      if (isTrainedDate(cs)) {
        current++;
      } else if (planRestOnDate(cs)) {
        if (!restDayBridgesStreak(cs, cache)) break;
      } else {
        break;
      }
      if (cs <= earliest) break;
      cursor = addDays(cursor, -1);
    }

    var best = 0, run = 0;
    var d = parse(earliest);
    for (var g = 0; g < 7300; g++) {
      var ds = iso(d);
      if (ds > ts) break;
      if (isTrainedDate(ds)) {
        run++;
        if (run > best) best = run;
      } else if (planRestOnDate(ds)) {
        if (!restDayBridgesStreak(ds, cache)) run = 0;
      } else if (ds !== ts) {
        // Día programado para entrenar que no se completó ni era descanso.
        run = 0;
      }
      d = addDays(d, 1);
    }

    return { current: current, best: best };
  }

  // El formulario de cardio guarda el registro completo del día. Estos campos
  // no forman parte de ese formulario, así que se conservan al editar o mover
  // una sesión para no perder la marca de pesas.
  function copyWeightsCompletion(target, source) {
    if (!target || !source) return target;
    ['weightsDone', 'weightsDoneAt', 'weightsDoneAuto', 'weightsDoneOptOut', 'weightsRoutine'].forEach(function (key) {
      if (Object.prototype.hasOwnProperty.call(source, key)) target[key] = source[key];
    });
    return target;
  }

  /* ---------- modales accesibles ----------
     Gestión ligera de foco para TODOS los diálogos: ficha de ejercicio,
     plantillas/respaldos/confirmaciones y diálogos inyectados (guía iOS).
     Tab/Shift+Tab quedan dentro del modal, Escape lo cierra y el foco vuelve
     al elemento que lo abrió. */
  var MODAL_FOCUSABLE = 'a[href],area[href],button:not([disabled]),input:not([disabled]):not([type="hidden"]),select:not([disabled]),textarea:not([disabled]),iframe,object,embed,[contenteditable="true"],[tabindex]:not([tabindex="-1"])';

  function modalIsVisible(el) {
    if (!el || el.hidden) return false;
    var style = window.getComputedStyle ? window.getComputedStyle(el) : null;
    return !style || (style.display !== 'none' && style.visibility !== 'hidden');
  }

  function dialogFocusables(root) {
    if (!root) return [];
    return Array.prototype.filter.call(root.querySelectorAll(MODAL_FOCUSABLE), function (el) {
      if (el.getAttribute('aria-hidden') === 'true' || el.tabIndex < 0) return false;
      return !!(el.offsetWidth || el.offsetHeight || el.getClientRects().length);
    });
  }

  function openDialog(modal, opener, focusTarget, fallbackOpener) {
    if (!modal) return;
    if (!modal.hasAttribute('role')) modal.setAttribute('role', 'dialog');
    if (!modal.hasAttribute('aria-modal')) modal.setAttribute('aria-modal', 'true');
    if (!modal.getAttribute('aria-labelledby')) {
      var heading = modal.querySelector('h1,h2,h3,[data-dialog-title]');
      if (heading) {
        if (!heading.id) heading.id = 'pfDialogTitle-' + Math.random().toString(36).slice(2, 8);
        modal.setAttribute('aria-labelledby', heading.id);
      }
    }
    var back = opener || document.activeElement;
    if (!back || back === document.body || modal.contains(back)) back = modal.__pfOpener || null;
    modal.__pfOpener = back;
    modal.__pfFallbackOpener = fallbackOpener || null;
    modal.hidden = false;
    var target = focusTarget || modal.querySelector('[data-dialog-focus]') || dialogFocusables(modal)[0] || modal;
    if (target && target.focus) { try { target.focus(); } catch (e) {} }
  }

  function closeDialog(modal) {
    if (!modal || modal.hidden) return;
    modal.hidden = true;
    var back = modal.__pfOpener;
    if (!back || !document.contains(back)) back = modal.__pfFallbackOpener;
    modal.__pfOpener = null;
    modal.__pfFallbackOpener = null;
    if (back && document.contains(back) && back.focus) { try { back.focus(); } catch (e) {} }
  }

  function activeDialog() {
    var list = document.querySelectorAll('[role="dialog"][aria-modal="true"]');
    for (var i = list.length - 1; i >= 0; i--) {
      if (modalIsVisible(list[i])) return list[i];
    }
    return null;
  }

  function dismissDialog(modal) {
    if (!modal) return;
    if (typeof modal.__pfDismiss === 'function') { modal.__pfDismiss(); return; }
    var closer = modal.querySelector('[data-dialog-close],[data-modal-close],[data-close-exercise],.ios-install-x,[id$="Close"]');
    if (closer && closer !== document.activeElement) { closer.click(); return; }
    closeDialog(modal);
  }

  document.addEventListener('keydown', function (e) {
    var modal = activeDialog();
    if (!modal) return;
    if (e.key === 'Escape' || e.key === 'Esc') {
      e.preventDefault();
      dismissDialog(modal);
      return;
    }
    if (e.key !== 'Tab') return;
    var items = dialogFocusables(modal);
    if (!items.length) { e.preventDefault(); if (modal.focus) modal.focus(); return; }
    var first = items[0], last = items[items.length - 1];
    if (!modal.contains(document.activeElement)) { e.preventDefault(); first.focus(); return; }
    if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
    else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
  });

  // Capta el disparador antes de que otros scripts muevan el foco al abrir.
  document.addEventListener('click', function (e) {
    var guide = $('iosInstallGuide');
    if (!guide || guide.__pfOpener) return;
    var trigger = e.target && e.target.closest ? e.target.closest('#iosInstallBtn,[data-dialog-open]') : null;
    if (trigger) guide.__pfOpener = trigger;
  }, true);

  /* Diálogo único para renombrar plantillas, borrarlas y confirmar acciones
     de respaldo (reinicio y carga de demo). */
  var actionModalCallback = null;

  function closeActionModal(value) {
    var modal = $('actionModal');
    var done = actionModalCallback;
    actionModalCallback = null;
    if (modal) {
      modal.__pfDismiss = null;
      closeDialog(modal);
    }
    if (typeof done === 'function') done(value);
  }

  function showActionModal(options) {
    var modal = $('actionModal');
    if (!modal) return false;
    options = options || {};
    var title = $('actionModalTitle');
    var message = $('actionModalMessage');
    var wrap = $('actionModalInputWrap');
    var input = $('actionModalInput');
    var inputLabel = $('actionModalInputLabel');
    var confirmBtn = $('actionModalConfirm');
    if (title) title.textContent = options.title || '';
    if (message) message.textContent = options.message || '';
    if (wrap && input) {
      wrap.hidden = !options.input;
      input.value = options.inputValue == null ? '' : String(options.inputValue);
      if (inputLabel) inputLabel.textContent = options.inputLabel || '';
      if (options.input) input.setAttribute('aria-label', options.inputLabel || options.title || '');
      else input.removeAttribute('aria-label');
    }
    if (confirmBtn) {
      confirmBtn.textContent = options.confirmLabel || t('btnDelete');
      if (confirmBtn.classList) confirmBtn.classList.toggle('danger', !!options.destructive);
    }
    actionModalCallback = typeof options.onConfirm === 'function' ? options.onConfirm : null;
    modal.__pfDismiss = function () { closeActionModal(null); };
    openDialog(modal, options.opener, options.input ? input : confirmBtn, options.fallbackOpener);
    return true;
  }

  if ($('actionModal')) {
    $('actionModal').addEventListener('click', function (e) {
      var el = e.target;
      if (!el || !el.closest) return;
      if (el.closest('[data-modal-close]')) { closeActionModal(null); return; }
      if (el.closest('#actionModalConfirm')) {
        var wrap = $('actionModalInputWrap');
        var input = $('actionModalInput');
        closeActionModal(wrap && !wrap.hidden && input ? input.value : true);
      }
    });
    if ($('actionModalInput')) {
      $('actionModalInput').addEventListener('keydown', function (e) {
        if (e.key === 'Enter') { e.preventDefault(); $('actionModalConfirm').click(); }
      });
    }
  }

  // El reinicio de datos vive en storage.js; se intercepta para usar el
  // diálogo accesible en lugar del window.confirm nativo.
  document.addEventListener('click', function (e) {
    var btn = e.target && e.target.closest ? e.target.closest('#btnResetData') : null;
    if (!btn) return;
    e.preventDefault();
    e.stopPropagation();
    showActionModal({
      title: t('btnResetData'),
      message: t('resetDataConfirm'),
      confirmLabel: t('btnResetData'),
      destructive: true,
      opener: btn,
      fallbackOpener: $('btnExportBackup'),
      onConfirm: function (ok) {
        if (ok && Storage && Storage.resetAllData) Storage.resetAllData();
      }
    });
  }, true);

  /* ---------- fecha de entrenamiento (hoy / días pasados) ---------- */
  function todayIso() { return Storage.todayIso ? Storage.todayIso() : iso(today()); }

  function currentDate() {
    var el = $('workoutDate');
    var value = (el && el.value) ? el.value : todayIso();
    return Storage.normalizeDate ? Storage.normalizeDate(value) : (value || todayIso());
  }

  function isPastDate(s) { return !!s && s < todayIso(); }

  function syncDateMirrors(date) {
    ['date', 'gdate', 'mealsDate'].forEach(function (id) { var m = $(id); if (m) m.value = date; });
  }

  /* ---------- acciones compartidas por los tres historiales ---------- */
  var ICON_EDIT = '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 20h9"/><path d="M16.5 3.5a2.12 2.12 0 0 1 3 3L7 19l-4 1 1-4Z"/></svg>';
  var ICON_DELETE = '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M3 6h18"/><path d="M8 6V4h8v2"/><path d="M19 6l-1 14H6L5 6"/><path d="M10 11v6M14 11v6"/></svg>';

  // editing = { type: 'day' | 'lift', key: clave en days/lifts, date: ISO }
  var editing = null;
  var armedDelete = null, armTimer = null;

  function actionButtons(kind, id, name) {
    var label = name == null ? '' : String(name);
    var editLabel = esc(t('btnEdit') + (label ? ' ' + label : ''));
    var delLabel = esc(t('btnDelete') + (label ? ' ' + label : ''));
    return '<div class="row-actions">' +
      '<button type="button" class="icon-btn" data-edit-' + kind + '="' + esc(id) + '" aria-label="' + editLabel + '" title="' + esc(t('btnEdit')) + '">' + ICON_EDIT + '</button>' +
      '<button type="button" class="icon-btn danger" data-del-' + kind + '="' + esc(id) + '" aria-label="' + delLabel + '" title="' + esc(t('btnDelete')) + '">' + ICON_DELETE + '</button>' +
      '</div>';
  }

  /* ---------- resúmenes compactos y tarjetas compartidas por los historiales ---------- */
  var COMPACT_LABELS = {
    es: {
      names: { treadmill: 'Cinta', stationary_bike: 'Bici fija', outdoor_bike: 'Bici', outdoor_walk: 'Caminata', elliptical: 'Elíptica', stairmaster: 'Escalera', rowing_machine: 'Remo', jump_rope: 'Soga', otro: 'Cardio' },
      incline: { flat: '0%', low: '2-4%', mid: '5-8%', high: '9-12%' }, inclineSuffix: 'incl.',
      modes: { intervals: 'Intervalos', continuous: 'Continuo' },
      resistance: { light: 'Res. baja', moderate: 'Res. media', heavy: 'Res. alta', climb: 'Res. subida' },
      level: { soft: 'Suave', moderate: 'Medio', intense: 'Alto', max: 'Máx.' },
      rhythm: { constant: 'Constante', intervals: 'Intervalos' },
      damper: { low: 'Nv.1-3', mid: 'Nv.4-6', high: 'Nv.7-10' },
      rower: { continuous: 'Continuo', intervals: 'Series' },
      terrain: { flat: 'Plano', hill: 'Pendiente', fast: 'Rápido', easy: 'Suave' },
      kmh: 'km/h', showMore: 'Ver más', showLess: 'Ver menos'
    },
    en: {
      names: { treadmill: 'Treadmill', stationary_bike: 'Bike', outdoor_bike: 'Bike', outdoor_walk: 'Walk', elliptical: 'Elliptical', stairmaster: 'Stairs', rowing_machine: 'Rower', jump_rope: 'Rope', otro: 'Cardio' },
      incline: { flat: '0%', low: '2-4%', mid: '5-8%', high: '9-12%' }, inclineSuffix: 'incline',
      modes: { intervals: 'Intervals', continuous: 'Continuous' },
      resistance: { light: 'Low res.', moderate: 'Med res.', heavy: 'High res.', climb: 'Climb' },
      level: { soft: 'Low', moderate: 'Medium', intense: 'High', max: 'Max' },
      rhythm: { constant: 'Steady', intervals: 'Intervals' },
      damper: { low: 'Lv.1-3', mid: 'Lv.4-6', high: 'Lv.7-10' },
      rower: { continuous: 'Steady', intervals: 'Intervals' },
      terrain: { flat: 'Flat', hill: 'Hill', fast: 'Fast', easy: 'Easy' },
      kmh: 'km/h', showMore: 'More', showLess: 'Less'
    },
    pt: {
      names: { treadmill: 'Esteira', stationary_bike: 'Bici fixa', outdoor_bike: 'Bici', outdoor_walk: 'Caminhada', elliptical: 'Elíptico', stairmaster: 'Escada', rowing_machine: 'Remo', jump_rope: 'Corda', otro: 'Cardio' },
      incline: { flat: '0%', low: '2-4%', mid: '5-8%', high: '9-12%' }, inclineSuffix: 'incl.',
      modes: { intervals: 'Intervalos', continuous: 'Contínuo' },
      resistance: { light: 'Res. baixa', moderate: 'Res. média', heavy: 'Res. alta', climb: 'Res. subida' },
      level: { soft: 'Suave', moderate: 'Médio', intense: 'Alto', max: 'Máx.' },
      rhythm: { constant: 'Constante', intervals: 'Intervalos' },
      damper: { low: 'Nv.1-3', mid: 'Nv.4-6', high: 'Nv.7-10' },
      rower: { continuous: 'Contínuo', intervals: 'Séries' },
      terrain: { flat: 'Plano', hill: 'Subida', fast: 'Rápido', easy: 'Suave' },
      kmh: 'km/h', showMore: 'Ver mais', showLess: 'Ver menos'
    },
    fr: {
      names: { treadmill: 'Tapis', stationary_bike: 'Vélo fixe', outdoor_bike: 'Vélo', outdoor_walk: 'Marche', elliptical: 'Elliptique', stairmaster: 'Escalier', rowing_machine: 'Rameur', jump_rope: 'Corde', otro: 'Cardio' },
      incline: { flat: '0%', low: '2-4%', mid: '5-8%', high: '9-12%' }, inclineSuffix: 'incl.',
      modes: { intervals: 'Intervalles', continuous: 'Continu' },
      resistance: { light: 'Rés. faible', moderate: 'Rés. moyenne', heavy: 'Rés. forte', climb: 'Rés. montée' },
      level: { soft: 'Doux', moderate: 'Moyen', intense: 'Élevé', max: 'Max.' },
      rhythm: { constant: 'Constant', intervals: 'Intervalles' },
      damper: { low: 'Niv.1-3', mid: 'Niv.4-6', high: 'Niv.7-10' },
      rower: { continuous: 'Continu', intervals: 'Séries' },
      terrain: { flat: 'Plat', hill: 'Pente', fast: 'Rapide', easy: 'Doux' },
      kmh: 'km/h', showMore: 'Voir plus', showLess: 'Voir moins'
    },
    it: {
      names: { treadmill: 'Tapis', stationary_bike: 'Bici fissa', outdoor_bike: 'Bici', outdoor_walk: 'Camminata', elliptical: 'Ellittica', stairmaster: 'Scale', rowing_machine: 'Remo', jump_rope: 'Corda', otro: 'Cardio' },
      incline: { flat: '0%', low: '2-4%', mid: '5-8%', high: '9-12%' }, inclineSuffix: 'incl.',
      modes: { intervals: 'Intervalli', continuous: 'Continuo' },
      resistance: { light: 'Res. bassa', moderate: 'Res. media', heavy: 'Res. alta', climb: 'Res. salita' },
      level: { soft: 'Dolce', moderate: 'Medio', intense: 'Alto', max: 'Max' },
      rhythm: { constant: 'Costante', intervals: 'Intervalli' },
      damper: { low: 'Liv.1-3', mid: 'Liv.4-6', high: 'Liv.7-10' },
      rower: { continuous: 'Continuo', intervals: 'Serie' },
      terrain: { flat: 'Piano', hill: 'Dislivello', fast: 'Veloce', easy: 'Dolce' },
      kmh: 'km/h', showMore: 'Mostra altro', showLess: 'Mostra meno'
    },
    de: {
      names: { treadmill: 'Laufband', stationary_bike: 'Rad', outdoor_bike: 'Rad', outdoor_walk: 'Gehen', elliptical: 'Ellipse', stairmaster: 'Stufen', rowing_machine: 'Rudern', jump_rope: 'Seil', otro: 'Cardio' },
      incline: { flat: '0%', low: '2-4%', mid: '5-8%', high: '9-12%' }, inclineSuffix: 'Steig.',
      modes: { intervals: 'Intervalle', continuous: 'Dauerhaft' },
      resistance: { light: 'Leicht', moderate: 'Mittel', heavy: 'Schwer', climb: 'Steigung' },
      level: { soft: 'Leicht', moderate: 'Mittel', intense: 'Hoch', max: 'Max' },
      rhythm: { constant: 'Konstant', intervals: 'Intervalle' },
      damper: { low: 'Stufe 1-3', mid: 'Stufe 4-6', high: 'Stufe 7-10' },
      rower: { continuous: 'Dauerhaft', intervals: 'Intervalle' },
      terrain: { flat: 'Flach', hill: 'Steigung', fast: 'Schnell', easy: 'Leicht' },
      kmh: 'km/h', showMore: 'Mehr', showLess: 'Weniger'
    },
    ru: {
      names: { treadmill: 'Беговая', stationary_bike: 'Велосипед', outdoor_bike: 'Велосипед', outdoor_walk: 'Прогулка', elliptical: 'Эллипсоид', stairmaster: 'Ступени', rowing_machine: 'Гребля', jump_rope: 'Скакалка', otro: 'Кардио' },
      incline: { flat: '0%', low: '2-4%', mid: '5-8%', high: '9-12%' }, inclineSuffix: 'укл.',
      modes: { intervals: 'Интервалы', continuous: 'Непрерывно' },
      resistance: { light: 'Низкое', moderate: 'Среднее', heavy: 'Высокое', climb: 'Подъём' },
      level: { soft: 'Мягкий', moderate: 'Средний', intense: 'Высокий', max: 'Макс.' },
      rhythm: { constant: 'Постоянный', intervals: 'Интервалы' },
      damper: { low: 'Ур.1-3', mid: 'Ур.4-6', high: 'Ур.7-10' },
      rower: { continuous: 'Непрерывно', intervals: 'Отрезки' },
      terrain: { flat: 'Ровно', hill: 'Подъём', fast: 'Быстро', easy: 'Легко' },
      kmh: 'км/ч', showMore: 'Ещё', showLess: 'Свернуть'
    },
    ja: {
      names: { treadmill: 'トレッドミル', stationary_bike: 'バイク', outdoor_bike: 'バイク', outdoor_walk: 'ウォーク', elliptical: 'エリプティカル', stairmaster: 'ステア', rowing_machine: 'ローイング', jump_rope: '縄跳び', otro: '有酸素' },
      incline: { flat: '0%', low: '2-4%', mid: '5-8%', high: '9-12%' }, inclineSuffix: '傾斜',
      modes: { intervals: 'インターバル', continuous: '連続' },
      resistance: { light: '低', moderate: '中', heavy: '高', climb: '登り' },
      level: { soft: '弱', moderate: '中', intense: '強', max: '最大' },
      rhythm: { constant: '一定', intervals: 'インターバル' },
      damper: { low: '段1-3', mid: '段4-6', high: '段7-10' },
      rower: { continuous: '連続', intervals: 'セット' },
      terrain: { flat: '平坦', hill: '上り', fast: '速い', easy: '軽め' },
      kmh: 'km/h', showMore: 'もっと見る', showLess: '閉じる'
    }
  };

  function compactDict() { return COMPACT_LABELS[curLang] || COMPACT_LABELS.es; }

  function escapeRegExp(s) { return String(s).replace(/[.*+?^${}()|[\]\\]/g, '\\$&'); }

  function shortenCardioName(s) {
    return String(s || '').split('(')[0].split('/')[0].split(',')[0].trim();
  }

  // Registros antiguos: quita el nombre repetido de la máquina y acorta el detalle.
  function cleanLegacyDetail(raw, r, fullName, shortName, w) {
    var s = String(raw || '');
    if (r.notes) s = s.split(r.notes).join(' ');
    [fullName, shortName].forEach(function (n) {
      if (n) s = s.replace(new RegExp(escapeRegExp(n), 'gi'), ' ');
    });
    s = s.replace(/\((?:suave|moderada|alta|low|medium|high|leicht|mittel|hoch|baja|média|faible|moyen|élevé|低|中|高)\)/gi, ' ');
    s = s.replace(/(inclinaci[oó]n|inclination|incline|inclina[cç][aã]o|steigung|傾斜)\s*(?:plana?|plano|flat|low|high)?\s*(\d+(?:[.,-]\d+)*\s*%)/gi,
      function (m, p1, p2) { return String(p2).replace(',', '.') + ' ' + w.inclineSuffix; });
    s = s.replace(/(intervalos?|intervals?|intervalles?|intervalli|intervalle)[^0-9]*(\d+(?:[.,]\d+)?)\s*(?:km\/h)?\s*(?:->|→|to|bis|a)\s*(\d+(?:[.,]\d+)?)(?:\s*km\/h)?/gi,
      function (m, p1, p2, p3) { return w.modes.intervals + ' ' + p2 + '-' + p3 + ' ' + w.kmh; });
    s = s.replace(/\s*->\s*/g, '-').replace(/\s*:\s*/g, ' ');
    s = s.replace(/\s{2,}/g, ' ').replace(/\s*·\s*/g, ' · ').replace(/^(?:\s|·)+|(?:\s|·)+$/g, '');
    return s;
  }

  // Resumen de una sesión de cardio en una sola línea, sin repetir la máquina.
  function compactCardioSummary(r) {
    if (!r) return '';
    var w = compactDict();
    var actId = r.activity || (r.detailFields && r.detailFields.activity) || '';
    var values = r.detailFields && r.detailFields.values;
    var customName = values && values.activityName;
    var fullName = customName || (actId ? getCardioEquipmentName(actId, curLang) : '');
    var name = customName || (w.names && w.names[actId]) || shortenCardioName(fullName);
    var parts = [];
    if (name) parts.push(name);
    if (r.intensity) parts.push(getIntensityLabel(r.intensity));
    if (r.distance) parts.push(r.distance);

    if (values && typeof values === 'object' && Object.keys(values).length) {
      var group = getDetailGroup(actId);
      var seg = [];
      if (group === 'alternative') {
        if (values.activityDistance && values.activityDistance !== r.distance) seg.push(values.activityDistance);
      } else if (group === 'treadmill') {
        if (w.incline[values.cdIncline]) seg.push(w.incline[values.cdIncline] + ' ' + w.inclineSuffix);
        var mode = values.cdMode === 'intervals' ? w.modes.intervals : w.modes.continuous;
        if (values.cdMode === 'intervals' && values.cdSpeedBase && values.cdSpeedPeak) {
          mode += ' ' + values.cdSpeedBase + '-' + values.cdSpeedPeak + ' ' + w.kmh;
        } else if (values.cdSpeedBase) {
          mode += ' ' + values.cdSpeedBase + ' ' + w.kmh;
        }
        seg.push(mode);
      } else if (group === 'bike') {
        if (w.resistance[values.cdResistance]) seg.push(w.resistance[values.cdResistance]);
        seg.push(values.cdBikeMode === 'intervals' ? w.modes.intervals : w.modes.continuous);
      } else if (group === 'level') {
        if (w.level[values.cdLevel]) seg.push(w.level[values.cdLevel]);
        seg.push(values.cdRhythm === 'intervals' ? w.rhythm.intervals : w.rhythm.constant);
      } else if (group === 'rower') {
        if (w.damper[values.cdDamper]) seg.push(w.damper[values.cdDamper]);
        seg.push(values.cdRowerFocus === 'intervals' ? w.rower.intervals : w.rower.continuous);
      } else if (w.terrain[values.cdTerrain]) {
        seg.push(w.terrain[values.cdTerrain]);
      }
      parts = parts.concat(seg.filter(Boolean));
    } else if (r.entreno) {
      var legacy = cleanLegacyDetail(r.entreno, r, fullName, name, w);
      if (legacy) parts.push(legacy);
    }
    if (r.notes) parts.push(r.notes);
    return parts.filter(Boolean).join(' · ');
  }

  var EMPTY_MEAL_RE = /^(nada|none|ningun[ao]?|sin nada|n\/a|na|-)$/i;
  // Bloques de comida (Desayuno, Almuerzo, Merienda, Cena, Durante el día) con
  // contenido real. El conteo alimenta la pestaña Total y el calendario.
  function filledMealKeys(record) {
    if (!record) return [];
    return MEAL_KEYS.filter(function (m) {
      var v = String(record[m] == null ? '' : record[m]).trim();
      return !!v && !EMPTY_MEAL_RE.test(v);
    });
  }
  function hasMealContent(r) {
    return filledMealKeys(r).length > 0;
  }
  function mealCountForDate(date) {
    return filledMealKeys(days[date]).length;
  }
  function mealsIngestedLabel(count) {
    var key = count === 0 ? 'mealsIngestedNone' : (count === 1 ? 'mealsIngested1' : 'mealsIngestedN');
    return t(key).replace('{count}', fmt(count, 0));
  }
  function mealsCountLine(date) {
    return fmtDateFull(date) + ' · ' + mealsIngestedLabel(mealCountForDate(date));
  }

  // Solo comidas con contenido real, en una línea separada por " · ".
  function compactMealHtml(r) {
    if (!r) return '';
    return filledMealKeys(r).map(function (m) {
      return '<span class="hist-meal"><b>' + esc(t(m)) + ':</b> ' + esc(String(r[m]).trim()) + '</span>';
    }).join('<span class="hist-sep"> · </span>');
  }

  // Las comidas viven en el mismo registro diario que cardio y pesas, pero son
  // un seguimiento independiente: nunca marcan el día como entrenado.
  function copyMealFields(target, source) {
    if (!target || !source) return target;
    MEAL_KEYS.forEach(function (key) {
      if (Object.prototype.hasOwnProperty.call(source, key)) target[key] = source[key];
    });
    return target;
  }

  function hasNonMealDayContent(dateIso, record) {
    var r = record || days[dateIso] || {};
    return !!(r.exercised || r.weightsDone || num(r.km) || num(r.kcal) ||
      num(r.steps) || num(r.minutes) ||
      String(r.notes || '').trim() || String(r.entreno || '').trim() ||
      liftsOnDate(dateIso).length);
  }

  function histPill(text, cls) {
    return '<span class="hist-pill' + (cls ? ' ' + cls : '') + '">' + esc(text) + '</span>';
  }
  function histMetricList(items) {
    return items.filter(Boolean).join('<span class="hist-sep">·</span>');
  }
  function histPlainText(html) {
    var d = document.createElement('div');
    d.innerHTML = html;
    return (d.textContent || '').replace(/\s+/g, ' ').trim();
  }
  function histDetail(html) {
    if (!html) return '';
    var long = histPlainText(html).length > 140;
    return '<div class="hist-detail-line" data-toggle-detail="1" role="button" tabindex="0" aria-expanded="false">' + html + '</div>' +
      (long ? '<button type="button" class="hist-more" data-toggle-detail="1" aria-expanded="false">' + esc(compactDict().showMore) + '</button>' : '');
  }
  function histDetailText(summary, mealsHtml) {
    var out = summary ? '<span>' + esc(summary) + '</span>' : '';
    if (mealsHtml) out += (out ? '<br>' : '') + '<span class="hist-meals">' + mealsHtml + '</span>';
    return out;
  }
  function histCard(mainHtml, detailHtml, actionsHtml) {
    return '<article class="hist-card">' +
      '<div class="hist-card-main">' + mainHtml + '</div>' +
      (actionsHtml || '') +
      (detailHtml ? '<div class="hist-card-detail">' + detailHtml + '</div>' : '') +
      '</article>';
  }
  function liftDate(v) {
    return /^\d{4}-\d{2}-\d{2}$/.test(v.date || '') ? v.date : todayIso();
  }

  function showEditBar(date) {
    var bar = $('editBar');
    if (!bar) return;
    bar.hidden = false;
    var status = $('editStatus');
    var d = date || (editing && editing.date);
    if (status) status.textContent = t('editingSession') + (d ? ': ' + fmtDate(d) : '');
  }

  function setEditing(next) {
    editing = next;
    if (next) showEditBar(next.date);
    else {
      var bar = $('editBar');
      if (bar) bar.hidden = true;
    }
  }

  function cancelEdit() {
    setEditing(null);
    clearForm();
    say('msg', '');
    say('gmsg', '');
  }

  function editDayRecord(date) {
    if (!days[date]) return;
    setEditing({ type: 'day', key: date, date: date });
    showTab('cardio');
    setWorkoutDate(date, { load: false, scroll: false });
    fillForm(date, { scroll: true });
    say('msg', t('editingSession') + ': ' + fmtDate(date));
  }

  function editLiftRecord(id) {
    var v = lifts[id];
    if (!v) return;
    var date = /^\d{4}-\d{2}-\d{2}$/.test(v.date || '') ? v.date : todayIso();
    setEditing({ type: 'lift', key: id, date: date });
    showTab('pesas');
    // Carga también el formulario de cardio de esa fecha para mantener ambos
    // formularios coherentes con #workoutDate.
    setWorkoutDate(date, { scroll: false });

    if ($('gtype')) $('gtype').value = normalizeLiftGroup(v.tipo || 'mancuernas');
    var exObj = (v.exerciseKey && EX_NAME_MAP[v.exerciseKey]) ? EX_NAME_MAP[v.exerciseKey] : null;
    if (!exObj && v.ejercicio) {
      exObj = EX_NAME_MAP[getCanonicalExerciseKey(v.ejercicio)] || null;
    }
    if ($('liftMuscleSelect')) $('liftMuscleSelect').value = exObj ? getLiftMuscleFilter(exObj) : 'all';
    renderLiftExerciseSelect({ exerciseKey: exObj ? exObj.key : '' });
    fillExList();
    if (!exObj) {
      if ($('liftExerciseSelect')) $('liftExerciseSelect').value = CUSTOM_EXERCISE_VALUE;
      if ($('gex')) $('gex').value = v.ejercicio || '';
      updateCustomExerciseVisibility();
    } else if ($('gex')) {
      $('gex').value = '';
    }
    if ($('gsets')) $('gsets').value = num(v.series) || 1;
    if ($('greps')) $('greps').value = num(v.reps) || 1;
    if ($('gkg')) $('gkg').value = num(v.kg) > 0 ? v.kg : '';
    updateLiftWeightHint();
    var note = $('gLastRecordNote');
    if (note) note.style.display = 'none';
    if ($('gf') && $('gf').scrollIntoView) $('gf').scrollIntoView({ behavior: 'smooth', block: 'center' });
    say('gmsg', t('editingSession') + ': ' + fmtDate(date));
  }

  function refreshHistoryViews() {
    renderDays();
    renderTotalHistory();
    renderTotalDaySummary();
    renderSelectedLifts(currentDate());
    renderLifts();
    if (typeof renderMeasures === 'function') renderMeasures();
  }

  function armOrDelete(btn, kind, id) {
    id = String(id);
    var same = armedDelete && armedDelete.kind === kind && armedDelete.id === id;
    if (!same) {
      armedDelete = { kind: kind, id: id };
      btn.textContent = t('confirmDelete');
      btn.classList.add('armed');
      btn.setAttribute('aria-label', t('confirmDelete'));
      clearTimeout(armTimer);
      armTimer = setTimeout(function () { armedDelete = null; refreshHistoryViews(); }, 3000);
      return;
    }

    clearTimeout(armTimer);
    armedDelete = null;
    var wasEditing = editing && ((kind === 'day' && editing.type === 'day' && editing.key === id) ||
      (kind === 'lift' && editing.type === 'lift' && editing.key === id));
    var changedLiftDate = null;
    if (kind === 'day') {
      if (Storage.deleteDay) Storage.deleteDay(days, id);
      else { delete days[id]; save(LS_DAYS, days); }
    } else if (kind === 'measure') {
      if (Storage.deleteMeasure) Storage.deleteMeasure(measures, id);
      else { delete measures[id]; save(LS_MEASURES, measures); }
    } else {
      if (lifts[id]) changedLiftDate = liftDate(lifts[id]);
      if (Storage.deleteLift) Storage.deleteLift(lifts, id);
      else { delete lifts[id]; save(LS_LIFTS, lifts); }
    }
    if (changedLiftDate) syncWeightsRoutineCompletion(changedLiftDate);
    if (wasEditing) {
      setEditing(null);
      clearForm();
    }
    render();
  }

  function toggleHistDetail(el) {
    var card = el.closest ? el.closest('.hist-card') : null;
    if (!card) return;
    var expanded = card.classList.toggle('expanded');
    var w = compactDict();
    var btn = card.querySelector('.hist-more');
    if (btn) {
      btn.textContent = expanded ? w.showLess : w.showMore;
      btn.setAttribute('aria-expanded', expanded ? 'true' : 'false');
    }
    var line = card.querySelector('.hist-detail-line');
    if (line) line.setAttribute('aria-expanded', expanded ? 'true' : 'false');
  }

  function handleHistoryAction(e) {
    var finish = e.target && e.target.closest ? e.target.closest('[data-finish-routine]') : null;
    if (finish) { toggleWeightsRoutineDone(finish.getAttribute('data-finish-routine')); return; }
    var toggle = e.target && e.target.closest ? e.target.closest('[data-toggle-detail]') : null;
    if (toggle) { toggleHistDetail(toggle); return; }
    var btn = e.target && e.target.closest ? e.target.closest('button') : null;
    if (!btn) return;
    if (btn.id === 'btnCancelEdit') { cancelEdit(); return; }
    var editDay = btn.getAttribute('data-edit-day');
    if (editDay) { editDayRecord(editDay); return; }
    var delDay = btn.getAttribute('data-del-day');
    if (delDay) { armOrDelete(btn, 'day', delDay); return; }
    var editLift = btn.getAttribute('data-edit-lift');
    if (editLift) { editLiftRecord(editLift); return; }
    var delLift = btn.getAttribute('data-del-lift');
    if (delLift) { armOrDelete(btn, 'lift', delLift); return; }
    var delMeasure = btn.getAttribute('data-del-measure');
    if (delMeasure) { armOrDelete(btn, 'measure', delMeasure); }
  }

  document.addEventListener('click', handleHistoryAction);
  document.addEventListener('keydown', function (e) {
    if ((e.key === 'Enter' || e.key === ' ') && e.target && e.target.classList &&
        e.target.classList.contains('hist-detail-line')) {
      e.preventDefault();
      toggleHistDetail(e.target);
    }
  });

  function renderSelectedLifts(date) {
    var box = $('selectedLifts');
    if (!box) return;
    var list = liftsOnDate(date);
    var finishHtml = (date && date <= todayIso()) ? finishRoutineButtonHtml(date) : '';
    var listHtml;
    if (!list.length) {
      listHtml = '<p class="empty">' + esc(t('noLiftsOnDate')) + '</p>';
    } else {
      listHtml = list.map(function (it) {
        var v = it.v;
        return '<div class="selected-lift"><div class="what">' +
          exerciseLink(v.exerciseKey || v.ejercicio, exerciseDisplayName(v.ejercicio)) +
          ' <small>· ' + esc(getTypeLabel(v.tipo)) + '</small><br>' +
          fmt(num(v.series), 0) + ' × ' + fmt(num(v.reps), 0) + ' ' + t('withConnector') + ' ' + fmt(num(v.kg), 1) + ' kg</div>' +
          actionButtons('lift', it.id, v.ejercicio) + '</div>';
      }).join('');
    }
    box.innerHTML = finishHtml + listHtml;
  }

  function updateWorkoutDateUI() {
    var el = $('workoutDate');
    if (!el) return;
    var date = currentDate(), tIso = todayIso(), isToday = (date === tIso);
    el.max = tIso;
    if (el.value !== date) el.value = date;
    syncDateMirrors(date);

    var badge = $('workoutDateBadge');
    if (badge) {
      badge.textContent = isToday ? t('btnToday') : fmtDate(date);
      badge.hidden = false;
    }
    var btnToday = $('btnToday');
    if (btnToday) btnToday.hidden = isToday;

    var notice = $('pastDayNotice');
    if (notice) {
      notice.hidden = isToday;
      notice.className = 'msg past-day-notice';
      notice.textContent = isToday ? '' : t('editingPastDay').replace('{date}', fmtDate(date));
    }
    renderSelectedLifts(date);
    renderMealsSummary(date);
    renderTotalDaySummary();
    renderTodayPlan();
    renderWeekStrip();
    renderTodayRoutine();
    renderLiftExerciseSelect({ keepSelection: true });
    renderSuggestedCardio();
    renderCardioActivitySelect();
  }

  function setWorkoutDate(date, opts) {
    cardioActivityManual = false;
    opts = opts || {};
    var el = $('workoutDate');
    if (!el) return;
    var value = Storage.normalizeDate ? Storage.normalizeDate(date) : (date || todayIso());
    if (value > todayIso()) {
      say('msg', t('futureDateNotAllowed'), true);
      value = todayIso();
    }
    el.value = value;
    updateWorkoutDateUI();
    if (opts.load !== false) {
      if (days[value]) {
        fillForm(value, { scroll: !!opts.scroll });
      } else {
        clearForm(true);
      }
    }
    fillMealsForm(value);
  }

  function t(k) {
    var dict = I18N[curLang] || I18N.es;
    return dict[k] !== undefined ? dict[k] : (I18N.es[k] !== undefined ? I18N.es[k] : k);
  }

  function fmtDate(s) {
    var loc = LOCALE[curLang] || 'es-ES';
    return parse(s).toLocaleDateString(loc, { weekday: 'short', day: 'numeric', month: 'short' });
  }

  // Fecha numérica completa (dd/mm/aaaa o el equivalente local) para las líneas
  // de conteo de comidas: "30/11/2026 · ingirió 3 comidas".
  function fmtDateFull(s) {
    var loc = LOCALE[curLang] || 'es-ES';
    return parse(s).toLocaleDateString(loc, { day: '2-digit', month: '2-digit', year: 'numeric' });
  }

  function fmt(n, dec) {
    var loc = LOCALE[curLang] || 'es-ES';
    return (Math.round(n * Math.pow(10, dec)) / Math.pow(10, dec)).toLocaleString(loc, { maximumFractionDigits: dec });
  }

  function getTypeLabel(tipo) {
    var types = (I18N[curLang] || I18N.es).types || {};
    return types[tipo] || (I18N.es.types || {})[tipo] || tipo;
  }

  function getRoutineInfo(wd) {
    var dict = (I18N[curLang] || I18N.es).routines || {};
    return dict[wd] || (I18N.es.routines[wd] || { name: '', sub: '' });
  }

  function load(key) {
    if (Storage.load) return Storage.load(key);
    try { var g = JSON.parse(localStorage.getItem(key) || 'null'); return g && typeof g === 'object' ? g : {}; } catch (e) { return {}; }
  }
  function save(key, obj) {
    if (Storage.save) { Storage.save(key, obj); return; }
    try { localStorage.setItem(key, JSON.stringify(obj)); } catch (e) {}
  }

  function detectLang() {
    try {
      var stored = localStorage.getItem(LS_LANG);
      if (stored && SUPPORTED_LANGS.indexOf(stored) >= 0) return stored;
    } catch (e) {}
    var nav = (navigator.languages && navigator.languages.length ? navigator.languages[0] : (navigator.language || 'es')).toLowerCase();
    var code = nav.split('-')[0];
    if (SUPPORTED_LANGS.indexOf(code) >= 0) return code;
    return 'es';
  }

  function applyLang(lang) {
    if (SUPPORTED_LANGS.indexOf(lang) < 0) lang = 'es';
    curLang = lang;
    window.PulseFit.curLang = lang;
    try { localStorage.setItem(LS_LANG, lang); } catch (e) {}
    document.documentElement.lang = lang;
    if ($('langSelect')) $('langSelect').value = lang;

    document.querySelectorAll('[data-i18n]').forEach(function (el) {
      var k = el.getAttribute('data-i18n');
      var val = t(k);
      if (val) el.textContent = val;
    });

    document.querySelectorAll('[data-i18n-ph]').forEach(function (el) {
      var k = el.getAttribute('data-i18n-ph');
      var val = t(k);
      if (val) el.placeholder = val;
    });

    // Opciones generadas dinámicamente (constructor de cardio, etc.).
    document.querySelectorAll('option[data-i18n]').forEach(function (opt) {
      var val = t(opt.getAttribute('data-i18n'));
      if (val) opt.textContent = val;
    });

    var gtype = $('gtype');
    if (gtype) {
      for (var i = 0; i < gtype.options.length; i++) {
        var opt = gtype.options[i];
        opt.textContent = getTypeLabel(opt.value);
      }
    }

    var cfgGoal = $('cfgGoal');
    if (cfgGoal) {
      for (var gi = 0; gi < cfgGoal.options.length; gi++) {
        var gOpt = cfgGoal.options[gi];
        var gKey = 'goal' + gOpt.value.charAt(0).toUpperCase() + gOpt.value.slice(1).replace(/_([a-z])/g, function (m, p1) { return p1.toUpperCase(); });
        var gText = t(gKey);
        if (gText) gOpt.textContent = gText;
      }
    }

    var cfgSplit = $('cfgSplit');
    if (cfgSplit) {
      for (var si = 0; si < cfgSplit.options.length; si++) {
        var sOpt = cfgSplit.options[si];
        var sKey = 'split' + sOpt.value.charAt(0).toUpperCase() + sOpt.value.slice(1).replace(/_([a-z])/g, function (m, p1) { return p1.toUpperCase(); });
        var sText = t(sKey);
        if (sText) sOpt.textContent = sText;
      }
    }

    var cardioCfgGoal = $('cardioCfgGoal');
    if (cardioCfgGoal) {
      for (var cgi = 0; cgi < cardioCfgGoal.options.length; cgi++) {
        var cgOpt = cardioCfgGoal.options[cgi];
        var cgKey = cgOpt.getAttribute('data-i18n');
        if (cgKey) {
          var cgText = t(cgKey);
          if (cgText) cgOpt.textContent = cgText;
        }
      }
    }

    var cardioIntensity = $('cardioIntensity');
    if (cardioIntensity) {
      for (var cii = 0; cii < cardioIntensity.options.length; cii++) {
        var ciOpt = cardioIntensity.options[cii];
        var ciKey = ciOpt.getAttribute('data-i18n');
        if (ciKey) {
          var ciText = t(ciKey);
          if (ciText) ciOpt.textContent = ciText;
        }
      }
    }

    var btnSyncTimerText = $('btnSyncTimerText');
    if (btnSyncTimerText && GOALS[routineConfig.goal]) {
      btnSyncTimerText.textContent = GOALS[routineConfig.goal].rest + 's ' + t('timerRest').toLowerCase();
    }

    var prog = t('progressionItems');
    if (Array.isArray(prog) && $('progList')) {
      $('progList').innerHTML = prog.map(function (item) { return '<li>' + esc(item) + '</li>'; }).join('');
    }

    document.querySelectorAll('[data-i18n-title]').forEach(function (el) {
      var k = el.getAttribute('data-i18n-title');
      var val = t(k);
      if (val) el.title = val;
    });

    document.querySelectorAll('[data-i18n-aria]').forEach(function (el) {
      var k = el.getAttribute('data-i18n-aria');
      var val = t(k);
      if (val) el.setAttribute('aria-label', val);
    });

    if (typeof updateTimerLabels === 'function') updateTimerLabels();

    renderCardioDetailBuilder();
    renderLiftMuscleSelect();
    renderLiftExerciseSelect();
    fillExList();
    if (editing) showEditBar();
    render();
    if (activeExerciseDetailKey) renderExerciseDetail();
  }

  /* ---------- plan semanal, calendario, comparación y medidas ---------- */
  function validIso(s) {
    if (!/^\d{4}-\d{2}-\d{2}$/.test(s || '')) return false;
    var p = s.split('-'), y = +p[0], m = +p[1] - 1, d = +p[2];
    var dt = new Date(y, m, d, 12, 0, 0, 0);
    return dt.getFullYear() === y && dt.getMonth() === m && dt.getDate() === d;
  }

  function attr(s) {
    return esc(s).replace(/'/g, '&#39;');
  }

  function defaultPlan() {
    return { weekdays: {}, dates: {} };
  }

  function isLegacySplitHeaderEntry(entry) {
    if (!entry || typeof entry !== 'object') return false;
    var weights = String(entry.weights || '').trim();
    if (weights.indexOf('split:') === 0) return true;
    if (entry.templateId || /^template:/i.test(weights) || /^routine:/i.test(weights)) {
      return false;
    }
    var name = String(entry.name || '').trim().toLocaleLowerCase();
    if (!name) return false;
    var headerNames = {};
    SUPPORTED_LANGS.forEach(function (lang) {
      var dict = I18N[lang];
      if (!dict) return;
      ['splitCurrent', 'splitPpl', 'splitUpperLower', 'splitFullBody'].forEach(function (k) {
        if (dict[k]) headerNames[String(dict[k]).trim().toLocaleLowerCase()] = true;
      });
      if (dict.splitNames) {
        Object.keys(dict.splitNames).forEach(function (sk) {
          if (dict.splitNames[sk]) headerNames[String(dict.splitNames[sk]).trim().toLocaleLowerCase()] = true;
        });
      }
    });
    return !!headerNames[name];
  }

  function stripLegacySplitHeaders(plan) {
    var changed = false;
    if (!plan || typeof plan !== 'object') return false;
    ['weekdays', 'dates'].forEach(function (scope) {
      var src = plan[scope];
      if (!src || typeof src !== 'object') return;
      Object.keys(src).forEach(function (k) {
        if (isLegacySplitHeaderEntry(src[k])) {
          delete src[k];
          changed = true;
        }
      });
    });
    return changed;
  }

  function hasLegacyPlanEntries(p) {
    if (!p || typeof p !== 'object') return false;
    var found = false;
    ['weekdays', 'dates'].forEach(function (scope) {
      var src = p[scope];
      if (!src || typeof src !== 'object') return;
      Object.keys(src).forEach(function (k) {
        var e = src[k];
        if (!e) return;
        if (typeof e !== 'object' || e.v !== 2 || typeof e.weights !== 'string' || typeof e.cardio !== 'string') {
          found = true;
        }
      });
    });
    return found;
  }

  function migrateLegacyPlanEntries(plan) {
    var changed = false;
    if (!plan || !plan.weekdays) return false;
    Object.keys(plan.weekdays).forEach(function (k) {
      var e = plan.weekdays[k];
      if (!e || typeof e !== 'object') return;
      var wd = parseInt(k, 10);
      if (e.mode === 'combo' && (!e.weights || e.weights === 'auto') && !weightsOptionForWeekday(wd)) {
        var def = defaultComboWeightsPart(wd);
        if (def && def.optionValue) {
          e.weights = def.optionValue;
          e.name = def.name;
          changed = true;
        }
      }
    });
    return changed;
  }

  function normalizePlan(p) {
    if (Storage.normalizePlan) {
      var normalized = Storage.normalizePlan(p);
      stripLegacySplitHeaders(normalized);
      return normalized;
    }
    var out = defaultPlan();
    if (!p || typeof p !== 'object') return out;
    ['weekdays', 'dates'].forEach(function (scope) {
      var src = p[scope];
      if (!src || typeof src !== 'object') return;
      Object.keys(src).forEach(function (k) {
        var e = src[k];
        if (!e) return;
        var clean = null;
        if (typeof e === 'string') {
          var s = e.trim();
          if (!s || s === 'auto') return;
          if (s === 'rest') clean = { v: 2, mode: 'rest', name: '', weights: 'none', cardio: 'none' };
          else if (s === 'cardio') clean = { v: 2, mode: 'cardio', name: '', weights: 'none', cardio: 'auto' };
          else if (s === 'combo') clean = { v: 2, mode: 'combo', name: '', weights: 'auto', cardio: 'auto' };
          else clean = { v: 2, mode: 'routine', name: '', weights: s.slice(0, 120), cardio: 'none' };
        } else if (typeof e === 'object') {
          var w = 'auto', c = 'auto';
          var isV2 = e.v === 2 || (typeof e.weights === 'string' && typeof e.cardio === 'string');
          if (isV2) {
            w = (typeof e.weights === 'string' && e.weights.trim()) ? e.weights.trim().slice(0, 120) : 'auto';
            c = (typeof e.cardio === 'string' && e.cardio.trim()) ? e.cardio.trim().slice(0, 80) : 'auto';
            if (w === 'auto' && c === 'auto' && e.mode !== 'combo') return;
          } else {
            var modes = ['rest', 'cardio', 'routine', 'combo'];
            var mode = modes.indexOf(e.mode) >= 0 ? e.mode : 'auto';
            if (mode === 'auto') return;
            if (mode === 'rest') { w = 'none'; c = 'none'; }
            else if (mode === 'cardio') { w = 'none'; c = (typeof e.cardio === 'string' && e.cardio.trim()) ? e.cardio.trim().slice(0, 80) : 'auto'; }
            else if (mode === 'combo') {
              w = (typeof e.weights === 'string' && e.weights.trim()) ? e.weights.trim().slice(0, 120) :
                (typeof e.templateId === 'string' && e.templateId ? 'template:' + e.templateId.slice(0, 80) : 'auto');
              c = (typeof e.cardio === 'string' && e.cardio.trim()) ? e.cardio.trim().slice(0, 80) : 'auto';
            } else {
              w = (typeof e.weights === 'string' && e.weights.trim()) ? e.weights.trim().slice(0, 120) :
                (typeof e.templateId === 'string' && e.templateId ? 'template:' + e.templateId.slice(0, 80) :
                  (typeof e.name === 'string' && e.name.trim() ? e.name.trim().slice(0, 120) : 'auto'));
              c = (typeof e.cardio === 'string' && e.cardio.trim()) ? e.cardio.trim().slice(0, 80) :
                (e.cardio === true ? 'auto' : 'none');
            }
          }
          var derivedMode = (w === 'none' && c === 'none') ? 'rest' :
            (w === 'none' ? 'cardio' : (c === 'none' ? 'routine' : (e.mode === 'combo' || (w !== 'auto' && c !== 'auto') ? 'combo' : 'routine')));
          clean = { v: 2, mode: derivedMode, name: String(e.name || ''), weights: w, cardio: c };
          if (typeof e.templateId === 'string' && e.templateId.length <= 80 && w !== 'none' && w !== 'auto') clean.templateId = e.templateId;
          else if (w.indexOf('template:') === 0) clean.templateId = w.slice(9, 89);
        }
        if (!clean) return;
        if (scope === 'weekdays') {
          var i = parseInt(k, 10);
          if (i >= 0 && i <= 6) out.weekdays[String(i)] = clean;
        } else if (validIso(k)) {
          out.dates[k] = clean;
        }
      });
    });
    stripLegacySplitHeaders(out);
    return out;
  }

  var PLAN_AUTO_HINTS = {
    es: 'pesas + cardio según lo activo',
    en: 'follows your active weights + cardio plans',
    pt: 'segundo os planos ativos de pesos + cardio',
    fr: 'selon vos plans actifs musculation + cardio',
    it: 'secondo i piani attivi pesi + cardio',
    de: 'entspricht deinen aktiven Kraft- + Cardio-Plänen',
    ru: 'по активным планам силовых + кардио',
    ja: 'アクティブな筋トレ＋有酸素プランに従う'
  };
  var CUSTOM_ROUTINE_KEYS = [
    'pulsefit_custom_routines', 'pulsefit_saved_routines', 'pulsefit_routine_templates',
    LS_TEMPLATES, 'pulsefit_templates', 'pulsefit_my_routines', 'pulsefit_customRoutines', 'pulsefit_routines'
  ];
  var ROUTINE_NAME_KEYS = ['name', 'title', 'label', 'routineName', 'templateName', 'rutina', 'plantilla'];

  function planAutoLabel() {
    var hint = PLAN_AUTO_HINTS[curLang] || PLAN_AUTO_HINTS.es;
    return t('planAuto') + ' (' + hint + ')';
  }

  /* ---------- plan combinado: pesas + cardio ---------- */
  // El plan "Auto" toma la sesión de pesas de la división activa y la
  // modalidad de cardio configurada en la pestaña Cardio. Cualquier día puede
  // sobrescribirse con pesas, cardio, ambos o descanso desde los desplegables.
  function cardioIsEnabled() {
    var cfg = cardioConfig || {};
    if (cfg.enabled === false || cfg.mode === 'off' ||
        cfg.plan === 'off' || cfg.plan === 'none' || cfg.plan === 'disabled') return false;
    return !!(CARDIO_GOALS[cfg.goal] && Array.isArray(cfg.equipment) && cfg.equipment.length);
  }

  function cardioPlanName() {
    var goalName = getCardioGoalName(cardioConfig.goal);
    return goalName ? t('tabCardio') + ' · ' + goalName : t('tabCardio');
  }

  function cardioPlanDetail(limit) {
    var list = (cardioConfig.equipment || []).map(function (id) {
      return getCardioEquipmentName(id, curLang);
    }).filter(Boolean);
    if (limit && list.length > limit) {
      return list.slice(0, limit).join(' · ') + ' +' + (list.length - limit);
    }
    return list.join(' · ');
  }

  function cardioScheduledOn(wd, hasWeights) {
    var cfg = cardioConfig || {};
    var day = cfg.days;
    if (Array.isArray(day)) return day.indexOf(wd) >= 0;
    if (day === 'rest') return !hasWeights;
    if (day && typeof day === 'object') return !!day[String(wd)];
    if (cfg.plan === 'rest_days' || cfg.mode === 'rest_days') return !hasWeights;
    return true;
  }

  var CARDIO_PLAN_GOALS = [
    { value: 'goal:fat_loss', i18nKey: 'cardioPlanFatLoss', goalKey: 'fat_loss', activityId: '' },
    { value: 'goal:hiit', i18nKey: 'cardioPlanHiit', goalKey: 'hiit', activityId: '' },
    { value: 'goal:endurance', i18nKey: 'cardioPlanEndurance', goalKey: 'endurance', activityId: '' },
    { value: 'goal:health_steps', i18nKey: 'cardioPlanHealthSteps', goalKey: 'health_steps', activityId: '' }
  ];
  var CARDIO_PLAN_DISCIPLINES = [
    { value: 'activity:walking', i18nKey: 'cardioDiscWalking', activityId: 'outdoor_walk', aliases: ['outdoor_walk', 'walking'] },
    { value: 'activity:running', i18nKey: 'cardioDiscRunning', activityId: 'running', aliases: ['running'] },
    { value: 'activity:stationary_bike', i18nKey: 'cardioDiscBike', activityId: 'stationary_bike', aliases: ['stationary_bike'] },
    { value: 'activity:swimming', i18nKey: 'cardioDiscSwimming', activityId: 'swimming', aliases: ['swimming'] },
    { value: 'activity:elliptical', i18nKey: 'cardioDiscElliptical', activityId: 'elliptical', aliases: ['elliptical'] },
    { value: 'activity:rowing_machine', i18nKey: 'cardioDiscRowing', activityId: 'rowing_machine', aliases: ['rowing_machine'] },
    { value: 'activity:jump_rope', i18nKey: 'cardioDiscJumpRope', activityId: 'jump_rope', aliases: ['jump_rope'] }
  ];

  function findCardioPlanOption(val) {
    var raw = String(val || '').trim();
    if (!raw || raw === 'auto' || raw === 'none') return null;
    var i, item;
    for (i = 0; i < CARDIO_PLAN_GOALS.length; i++) {
      item = CARDIO_PLAN_GOALS[i];
      if (item.value === raw || item.goalKey === raw) {
        return { value: item.value, name: t(item.i18nKey), goalKey: item.goalKey, activityId: '', isDiscipline: false };
      }
    }
    for (i = 0; i < CARDIO_PLAN_DISCIPLINES.length; i++) {
      item = CARDIO_PLAN_DISCIPLINES[i];
      if (item.value === raw || item.activityId === raw || (item.aliases && item.aliases.indexOf(raw) >= 0)) {
        return { value: item.value, name: t(item.i18nKey), goalKey: cardioConfig.goal, activityId: item.activityId, isDiscipline: true };
      }
    }
    return null;
  }

  function weightsOptionForWeekday(wd) {
    if (routineConfig.activeTemplateId) {
      var activeTpl = findTemplate(routineConfig.activeTemplateId);
      if (activeTpl && activeTpl.sessions && activeTpl.sessions.length) {
        var tplSess = activeTpl.sessions.filter(function (s) { return s.dayKey === wd; })[0];
        if (!tplSess) return null;
        return {
          name: tplSess.name || activeTpl.name,
          optionValue: 'template:' + activeTpl.id,
          templateId: activeTpl.id,
          split: SPLIT_DAYS[activeTpl.split] ? activeTpl.split : routineConfig.split,
          dayKey: wd,
          assigned: false
        };
      }
    }
    var split = routineConfig.split;
    if ((SPLIT_DAYS[split] || []).indexOf(wd) < 0) return null;
    var sess = getSplitSessionInfo(split, wd) || {};
    return {
      name: String(sess.name || '').trim() || t('planRoutine'),
      optionValue: 'routine:' + split + ':' + wd,
      split: split,
      dayKey: wd,
      assigned: false
    };
  }

  function explicitWeightsPart(raw, wd) {
    if (!raw) return null;
    var match = /^template:(.+)$/.exec(raw.weights || '');
    var tplId = (typeof raw.templateId === 'string' && findTemplate(raw.templateId)) ? raw.templateId :
      (match ? match[1] : '');
    if (tplId && findTemplate(tplId)) {
      var tpl = findTemplate(tplId);
      var tplDay = tpl.sessions.filter(function (s) { return s.dayKey === wd; })[0] || tpl.sessions[0];
      return {
        name: tpl.name,
        optionValue: 'template:' + tplId,
        templateId: tplId,
        split: SPLIT_DAYS[tpl.split] ? tpl.split : routineConfig.split,
        dayKey: (tplDay && tplDay.dayKey != null) ? tplDay.dayKey : wd,
        assigned: true
      };
    }
    var opt = raw.weights ? findRoutineOption(raw.weights) : null;
    if (!opt && raw.name) opt = findRoutineOption(raw.name);
    if (opt) {
      var pieces = /^routine:([^:]+):(\d+)$/.exec(opt.value);
      var splitMatch = /^split:(.+)$/.exec(opt.value);
      var optSplit = pieces ? pieces[1] : (splitMatch && SPLIT_DAYS[splitMatch[1]] ? splitMatch[1] : routineConfig.split);
      var optDays = SPLIT_DAYS[optSplit] || [];
      var optDay = pieces ? +pieces[2] : (optDays.indexOf(wd) >= 0 ? wd : (optDays[0] != null ? optDays[0] : wd));
      return {
        name: opt.name,
        optionValue: opt.value,
        split: optSplit,
        dayKey: optDay,
        assigned: true
      };
    }
    var name = String(raw.name || '').trim();
    if (!name) return null;
    return {
      name: name,
      optionValue: '',
      split: routineConfig.split,
      dayKey: wd,
      assigned: true
    };
  }

  // Si el usuario elige "Pesas + Cardio" en un día sin sesión en la división
  // activa, se usa la primera sesión de esa división para no perder las pesas.
  function defaultComboWeightsPart(wd) {
    var auto = weightsOptionForWeekday(wd);
    if (auto) return auto;
    var split = routineConfig.split;
    var days = (SPLIT_DAYS[split] || []).slice().sort(function (a, b) { return (+a) - (+b); });
    if (!days.length) return null;
    var dayKey = days[0];
    var sess = getSplitSessionInfo(split, dayKey) || {};
    return {
      name: String(sess.name || '').trim() || t('planRoutine'),
      optionValue: 'routine:' + split + ':' + dayKey,
      split: split,
      dayKey: dayKey,
      assigned: false
    };
  }

  function buildPlanEntry(raw, wd, source) {
    var rawWeights = (raw && typeof raw.weights === 'string' && raw.weights) ? raw.weights : 'auto';
    var rawCardio = (raw && typeof raw.cardio === 'string' && raw.cardio) ? raw.cardio :
      (raw && raw.mode === 'rest' ? 'none' :
        (raw && raw.mode === 'routine' && raw.cardio !== true ? 'none' : 'auto'));
    var isAuto = !raw || (rawWeights === 'auto' && rawCardio === 'auto' && raw.mode !== 'combo');
    var weightsPart = null, cardioPart = null;

    if (rawWeights === 'auto') {
      weightsPart = weightsOptionForWeekday(wd) || (raw && raw.mode === 'combo' ? defaultComboWeightsPart(wd) : null);
    } else if (rawWeights !== 'none') {
      weightsPart = explicitWeightsPart(raw, wd);
    }

    if (rawCardio === 'auto') {
      if (cardioIsEnabled() && cardioScheduledOn(wd, !!weightsPart)) {
        cardioPart = { value: 'auto', name: cardioPlanName(), goal: cardioConfig.goal, activity: '' };
      }
    } else if (rawCardio !== 'none') {
      var cOpt = findCardioPlanOption(rawCardio);
      if (cOpt) {
        cardioPart = { value: cOpt.value, name: cOpt.name, goal: cOpt.goalKey, activity: cOpt.activityId, isDiscipline: cOpt.isDiscipline };
      } else if (cardioIsEnabled()) {
        cardioPart = { value: 'auto', name: cardioPlanName(), goal: cardioConfig.goal, activity: '' };
      }
    }

    var mode = weightsPart ? (cardioPart ? 'combo' : 'routine') : (cardioPart ? 'cardio' : 'rest');
    var name;
    if (weightsPart && cardioPart) name = weightsPart.name + ' + ' + cardioPart.name;
    else if (weightsPart) name = weightsPart.name;
    else if (cardioPart) name = t('planSoloCardio') + ' · ' + cardioPart.name;
    else name = t('planRestDay');

    return {
      mode: mode,
      name: name,
      auto: isAuto,
      source: isAuto ? 'auto' : source,
      rawWeights: rawWeights,
      rawCardio: rawCardio,
      parts: { weights: weightsPart, cardio: cardioPart }
    };
  }

  function readStoredJson(key) {
    try {
      var raw = localStorage.getItem(key);
      return raw ? JSON.parse(raw) : null;
    } catch (e) { return null; }
  }

  function pushUniqueName(list, seen, name) {
    var value = String(name == null ? '' : name).trim();
    if (!value || value.length > 80) return;
    var key = value.toLocaleLowerCase();
    if (seen[key]) return;
    seen[key] = true;
    list.push(value);
  }

  function routineNameOf(value) {
    if (!value || typeof value !== 'object') return '';
    for (var i = 0; i < ROUTINE_NAME_KEYS.length; i++) {
      var k = ROUTINE_NAME_KEYS[i];
      if (typeof value[k] === 'string' && value[k].trim()) return value[k].trim();
    }
    return '';
  }

  function collectCustomRoutineNames(value, out, seen, depth) {
    if (!value || depth > 4) return;
    if (typeof value === 'string') { pushUniqueName(out, seen, value); return; }
    if (Array.isArray(value)) {
      value.forEach(function (item) { collectCustomRoutineNames(item, out, seen, depth + 1); });
      return;
    }
    if (typeof value !== 'object') return;
    var name = routineNameOf(value);
    var isRoutine = !!(value.days || value.sessions || value.exercises || value.weekdays || value.rows || value.items);
    if (name && isRoutine) pushUniqueName(out, seen, name);
    Object.keys(value).forEach(function (k) {
      if (ROUTINE_NAME_KEYS.indexOf(k) >= 0) return;
      var child = value[k];
      if (child && typeof child === 'object') collectCustomRoutineNames(child, out, seen, depth + 1);
    });
  }

  // Rutinas creadas/guardadas por el usuario: API pública, claves propias,
  // nombres asignados en el plan y metadatos de sesiones guardadas.
  function getCustomRoutineNames() {
    var out = [], seen = {};
    var pf = window.PulseFit || {};
    ['customRoutines', 'savedRoutines', 'routineTemplates', 'templates', 'routines'].forEach(function (prop) {
      if (pf[prop]) collectCustomRoutineNames(pf[prop], out, seen, 0);
    });
    CUSTOM_ROUTINE_KEYS.forEach(function (key) {
      var parsed = readStoredJson(key);
      if (parsed) collectCustomRoutineNames(parsed, out, seen, 0);
    });
    try {
      for (var i = 0; i < localStorage.length; i++) {
        var key = localStorage.key(i);
        if (!key || CUSTOM_ROUTINE_KEYS.indexOf(key) >= 0) continue;
        if (!/(custom|saved|my)[_-]?(routines?|templates?)|(routines?|templates?)[_-]?(custom|saved|my)/i.test(key)) continue;
        var stored = readStoredJson(key);
        if (stored) collectCustomRoutineNames(stored, out, seen, 0);
      }
    } catch (e) {}
    var plan = weeklyPlan || {};
    [plan.weekdays, plan.dates].forEach(function (scope) {
      Object.keys(scope || {}).forEach(function (k) {
        var e = scope[k];
        if (e && e.mode === 'routine' && e.name) pushUniqueName(out, seen, e.name);
      });
    });
    [days, lifts].forEach(function (records) {
      Object.keys(records || {}).forEach(function (k) {
        var r = records[k];
        if (!r || typeof r !== 'object') return;
        ['routine', 'rutina', 'routineName', 'template', 'plantilla'].forEach(function (prop) {
          if (typeof r[prop] === 'string') pushUniqueName(out, seen, r[prop]);
        });
      });
    });
    if (routineConfig && routineConfig.name) pushUniqueName(out, seen, routineConfig.name);
    return out;
  }

  // Catálogo único para ambos desplegables: sesiones reales de TODAS las
  // divisiones disponibles + rutinas/plantillas guardadas por el usuario.
  function getRoutineOptionCatalog() {
    var options = [], usedNames = {}, builtInNames = {};

    function splitLongName(splitKey) {
      var key = 'split' + splitKey.charAt(0).toUpperCase() +
        splitKey.slice(1).replace(/_([a-z])/g, function (m, p1) { return p1.toUpperCase(); });
      var value = t(key);
      return (typeof value === 'string' && value !== key) ? value : getSplitName(splitKey);
    }

    function add(id, name, qualifier, aliases, builtIn, forceQualify) {
      var base = String(name || '').trim() || t('planRoutine');
      var q = String(qualifier || '').trim();
      var prefix = (forceQualify && q) ? base + ' · ' + q : base;
      var finalName = prefix;
      var n = 2;
      while (usedNames[finalName.toLocaleLowerCase()]) {
        finalName = prefix + ' ' + (n++);
      }
      usedNames[finalName.toLocaleLowerCase()] = true;
      if (builtIn) builtInNames[finalName.toLocaleLowerCase()] = true;
      var allAliases = [base];
      (aliases || []).forEach(function (a) {
        if (a && allAliases.indexOf(String(a)) < 0) allAliases.push(String(a));
      });
      if (builtIn) {
        allAliases.forEach(function (a) { builtInNames[String(a).toLocaleLowerCase()] = true; });
      }
      options.push({ value: id, name: finalName, aliases: allAliases });
    }

    var splitKeys = Object.keys(SPLIT_DAYS);
    if (splitKeys.indexOf(routineConfig.split) >= 0) {
      splitKeys = [routineConfig.split].concat(splitKeys.filter(function (k) { return k !== routineConfig.split; }));
    }

    // Se agrupa primero para que los nombres no dependan del orden (ni de la
    // división activa): "Empuje A · PPL" sigue siendo el mismo al cambiar de split.
    var raw = [];
    splitKeys.forEach(function (splitKey) {
      var splitName = getSplitName(splitKey);
      var splitOptionName = splitLongName(splitKey);
      builtInNames[splitOptionName.toLocaleLowerCase()] = true;
      builtInNames[splitName.toLocaleLowerCase()] = true;
      var dayNames = t('dayNames') || [];
      (SPLIT_DAYS[splitKey] || []).slice().sort(function (a, b) { return (+a) - (+b); }).forEach(function (dayKey) {
        var sess = getSplitSessionInfo(splitKey, dayKey) || {};
        var dayName = dayNames[dayKey] || String((+dayKey) + 1);
        var baseName = String(sess.name || '').trim() || (splitName + ' · ' + dayName);
        var name = sessionQualifiedName(splitKey, dayKey, baseName);
        raw.push({
          id: 'routine:' + splitKey + ':' + dayKey,
          name: name,
          baseName: baseName,
          qualifier: splitName,
          aliases: baseName && baseName !== name ? [name, baseName] : [name]
        });
      });
    });

    var counts = {};
    raw.forEach(function (o) {
      var k = o.name.toLocaleLowerCase();
      counts[k] = (counts[k] || 0) + 1;
    });
    raw.forEach(function (o) {
      add(o.id, o.name, o.qualifier, o.aliases, true,
        counts[o.name.toLocaleLowerCase()] > 1 && !!o.qualifier);
    });

    getCustomRoutineNames().forEach(function (name) {
      var base = String(name || '').trim();
      if (!base || builtInNames[base.toLocaleLowerCase()] || usedNames[base.toLocaleLowerCase()]) return;
      add('routine:custom:' + (options.length + 1), base, '', [base], false, false);
    });

    // Etapa 2: las plantillas guardadas son rutinas seleccionables en el plan.
    templates.forEach(function (tpl) {
      add('template:' + tpl.id, tpl.name, '', [tpl.name], false, false);
    });

    return options;
  }

  function findRoutineOption(valueOrName) {
    var options = getRoutineOptionCatalog();
    var raw = String(valueOrName == null ? '' : valueOrName);
    var i, opt;
    for (i = 0; i < options.length; i++) {
      if (options[i].value === raw) return options[i];
    }
    var legacy = /^routine:(\d+)$/.exec(raw);
    if (legacy) {
      var activePrefix = 'routine:' + routineConfig.split + ':';
      var activeOptions = options.filter(function (o) { return o.value.indexOf(activePrefix) === 0; });
      return activeOptions[+legacy[1]] || options[+legacy[1]] || null;
    }
    var needle = raw.trim().toLocaleLowerCase();
    if (!needle) return null;
    var activeKeys = ['routine:' + routineConfig.split + ':', 'split:' + routineConfig.split];
    for (var pass = 0; pass < 2; pass++) {
      for (i = 0; i < options.length; i++) {
        opt = options[i];
        var isActive = activeKeys.some(function (prefix) { return opt.value.indexOf(prefix) === 0; });
        if ((pass === 0) !== isActive) continue;
        if (opt.name.toLocaleLowerCase() === needle ||
            opt.aliases.some(function (a) { return String(a).toLocaleLowerCase() === needle; })) return opt;
      }
    }
    return null;
  }

  function planModeName(raw) {
    if (!raw || raw.mode === 'auto') return t('planAuto');
    if (raw.mode === 'rest') return t('planRest');
    if (raw.mode === 'cardio') return t('planSoloCardio') + ' · ' + getCardioGoalName(cardioConfig.goal);
    if (raw.mode === 'combo') {
      var w = explicitWeightsPart(raw, 0) || defaultComboWeightsPart(0);
      return w ? (w.name + ' + ' + cardioPlanName()) : (t('tabWeights') + ' + ' + t('tabCardio'));
    }
    var opt = raw.weights ? findRoutineOption(raw.weights) : (raw.name ? findRoutineOption(raw.name) : null);
    return (opt && opt.name) || raw.name || t('planRoutine');
  }

  function optionName(value) {
    if (value === 'auto') return t('planAuto');
    if (value === 'rest') return t('planRest');
    if (value === 'cardio') return t('planSoloCardio');
    if (value === 'combo') return t('tabWeights') + ' + ' + t('tabCardio');
    var opt = findRoutineOption(value);
    return opt ? opt.name : t('planRoutine');
  }

  function weightsOptionsHtml(selected) {
    var html = '<option value="auto"' + (selected === 'auto' ? ' selected' : '') + '>' + esc(t('planAutoActive')) + '</option>';
    html += '<option value="none"' + (selected === 'none' ? ' selected' : '') + '>' + esc(t('planNoWeights')) + '</option>';
    getRoutineOptionCatalog().forEach(function (opt) {
      html += '<option value="' + attr(opt.value) + '"' + (selected === opt.value ? ' selected' : '') + '>' + esc(opt.name) + '</option>';
    });
    return html;
  }

  function cardioOptionsHtml(selected) {
    var html = '<option value="auto"' + (selected === 'auto' ? ' selected' : '') + '>' + esc(t('planAutoActive')) + '</option>';
    html += '<option value="none"' + (selected === 'none' ? ' selected' : '') + '>' + esc(t('planNoCardio')) + '</option>';
    html += '<optgroup label="' + attr(t('planCardioGroupPlans')) + '">';
    CARDIO_PLAN_GOALS.forEach(function (item) {
      html += '<option value="' + attr(item.value) + '"' + (selected === item.value ? ' selected' : '') + '>' + esc(t(item.i18nKey)) + '</option>';
    });
    html += '</optgroup>';
    html += '<optgroup label="' + attr(t('planCardioGroupDisciplines')) + '">';
    CARDIO_PLAN_DISCIPLINES.forEach(function (item) {
      html += '<option value="' + attr(item.value) + '"' + (selected === item.value ? ' selected' : '') + '>' + esc(t(item.i18nKey)) + '</option>';
    });
    html += '</optgroup>';
    return html;
  }

  function planOptionsHtml(selected, includeAuto) {
    var html = includeAuto ? '<option value="auto"' + (selected === 'auto' ? ' selected' : '') + '>' + esc(planAutoLabel()) + '</option>' : '';
    html += '<option value="rest"' + (selected === 'rest' ? ' selected' : '') + '>' + esc(t('planRest')) + '</option>';
    html += '<option value="cardio"' + (selected === 'cardio' ? ' selected' : '') + '>' + esc(t('tabCardio')) + '</option>';
    html += '<option value="combo"' + (selected === 'combo' ? ' selected' : '') + '>' + esc(optionName('combo')) + '</option>';
    getRoutineOptionCatalog().forEach(function (opt) {
      html += '<option value="' + attr(opt.value) + '"' + (selected === opt.value ? ' selected' : '') + '>' + esc(opt.name) + '</option>';
    });
    return html;
  }

  function weekdayPlanEntry(wd) {
    return buildPlanEntry(weeklyPlan.weekdays[wd], wd, 'weekday');
  }

  function isOverrideActive(override) {
    if (!override || typeof override !== 'object') return false;
    if (override.v === 2) return (override.weights && override.weights !== 'auto') || (override.cardio && override.cardio !== 'auto') || override.mode === 'combo';
    return !!(override.mode && override.mode !== 'auto');
  }

  function resolvePlanEntry(dateIso) {
    var key = validIso(dateIso) ? dateIso : todayIso();
    var wd = dow(parse(key));
    var override = weeklyPlan.dates[key];
    if (isOverrideActive(override)) {
      return buildPlanEntry(override, wd, 'date');
    }
    return weekdayPlanEntry(wd);
  }

  function planWeightsValueOf(raw, entry) {
    if (!raw || !raw.weights || raw.weights === 'auto') {
      if (raw && raw.mode === 'combo' && entry && entry.parts && entry.parts.weights && entry.parts.weights.optionValue) {
        return entry.parts.weights.optionValue;
      }
      return 'auto';
    }
    if (raw.weights === 'none') return 'none';
    var chosen = findRoutineOption(raw.weights) || (raw.name ? findRoutineOption(raw.name) : null);
    if (chosen) return chosen.value;
    if (raw.templateId && findTemplate(raw.templateId)) return 'template:' + raw.templateId;
    return 'auto';
  }

  function planCardioValueOf(raw) {
    if (!raw) return 'auto';
    // Misma derivación que buildPlanEntry: un día de descanso o una rutina
    // sin cardio explícito no debe convertirse en cardio automático.
    var value = (typeof raw.cardio === 'string' && raw.cardio) ? raw.cardio :
      (raw.mode === 'rest' ? 'none' :
        (raw.mode === 'routine' && raw.cardio !== true ? 'none' : 'auto'));
    if (value === 'auto') return 'auto';
    if (value === 'none') return 'none';
    var opt = findCardioPlanOption(value);
    return opt ? opt.value : 'auto';
  }

  function planValueOf(entry) {
    if (entry.auto) return 'auto';
    if (entry.mode === 'rest' || entry.mode === 'cardio' || entry.mode === 'combo') return entry.mode;
    var w = entry.parts && entry.parts.weights;
    if (w && w.optionValue) {
      var chosen = findRoutineOption(w.optionValue);
      if (chosen) return chosen.value;
    }
    var opt = findRoutineOption(entry.name);
    return opt ? opt.value : 'auto';
  }

  function persistWeeklyPlan() {
    window.PulseFit.weeklyPlan = weeklyPlan;
    if (Storage.savePlan) Storage.savePlan(weeklyPlan); else save(LS_PLAN, weeklyPlan);
  }

  function weekdayOfDateKey(dateKey) {
    return validIso(dateKey) ? dow(parse(dateKey)) : -1;
  }

  function clearPlanDateOverridesForWeekday(wd) {
    var target = Number(wd);
    if (!isFinite(target) || target < 0 || target > 6) return false;
    var removed = false;
    Object.keys(weeklyPlan.dates || {}).forEach(function (dateKey) {
      if (weekdayOfDateKey(dateKey) === target) {
        delete weeklyPlan.dates[dateKey];
        removed = true;
      }
    });
    return removed;
  }

  // Días recomendados para cada objetivo de cardio. Se combinan con la
  // división de pesas activa: cuando ambos coinciden el día queda como
  // "Pesas + Cardio" y los días sin ninguna sesión se marcan como descanso.
  var SYNCED_CARDIO_WEEKDAYS = {
    fat_loss: [0, 2, 4, 5],
    endurance: [1, 3, 5],
    hiit: [0, 3, 5],
    health_steps: [0, 1, 2, 3, 4, 5]
  };

  // Secuencias equilibradas por división. Cada día apunta a una sesión de la
  // misma división para que el plan no mezcle bloques de rutinas distintas al
  // cambiar de objetivo o de split.
  var SYNCED_SPLIT_WEEKDAYS = {
    current: [
      { day: 0, session: 5 }, // Empuje A
      { day: 1, session: 0 }, // Tirón A
      { day: 3, session: 2 }, // Empuje B
      { day: 4, session: 4 }  // Tirón B
    ],
    ppl: [
      { day: 0, session: 0 }, // Empuje A
      { day: 1, session: 1 }, // Tirón A
      { day: 2, session: 2 }, // Piernas A
      { day: 4, session: 4 }, // Empuje B
      { day: 5, session: 5 }  // Tirón y piernas
    ],
    upper_lower: [
      { day: 0, session: 0 }, // Torso A
      { day: 1, session: 1 }, // Pierna A
      { day: 3, session: 3 }, // Torso B
      { day: 4, session: 4 }  // Pierna B
    ],
    full_body: [
      { day: 0, session: 0 }, // Full Body A
      { day: 2, session: 2 }, // Full Body B
      { day: 4, session: 4 }  // Full Body C
    ]
  };

  // Variante híbrida de 5 días: torso/pierna al inicio, PPL en el centro y
  // pierna al final. Solo se usa cuando se pide explícitamente el modo
  // híbrido; las divisiones estándar nunca mezclan sus sesiones.
  var SYNCED_HYBRID_WEEKDAYS = [
    { day: 0, split: 'upper_lower', session: 0 }, // Torso A
    { day: 1, split: 'upper_lower', session: 1 }, // Pierna A
    { day: 3, split: 'ppl', session: 0 },         // Empuje A · PPL
    { day: 4, split: 'ppl', session: 1 },         // Tirón A · PPL
    { day: 5, split: 'upper_lower', session: 4 }  // Pierna B
  ];

  function splitSessionSchedule(splitKey, options) {
    if (options && options.hybrid) {
      return SYNCED_HYBRID_WEEKDAYS.map(function (item) {
        return { day: item.day, split: item.split, session: item.session };
      });
    }
    var fixed = SYNCED_SPLIT_WEEKDAYS[splitKey];
    if (fixed) {
      return fixed.map(function (item) {
        return { day: item.day, split: splitKey, session: item.session };
      });
    }
    return (SPLIT_DAYS[splitKey] || []).slice().sort(function (a, b) {
      return (+a) - (+b);
    }).map(function (dayKey) {
      return { day: +dayKey, split: splitKey, session: +dayKey };
    });
  }

  function makeSyncedPlanEntry(weightsVal, cardioVal) {
    var w = (typeof weightsVal === 'string' && weightsVal) ? weightsVal : 'auto';
    var c = (typeof cardioVal === 'string' && cardioVal) ? cardioVal : 'auto';
    var mode = (w === 'none' && c === 'none') ? 'rest' :
      (w === 'none' ? 'cardio' : (c === 'none' ? 'routine' :
        (w !== 'auto' && c !== 'auto' ? 'combo' : 'routine')));
    var entry = {
      v: 2,
      mode: mode,
      name: (w !== 'auto' && w !== 'none') ? optionName(w) : '',
      weights: w,
      cardio: c
    };
    if (w.indexOf('template:') === 0) entry.templateId = w.slice(9);
    return entry;
  }

  // Reconstruye la semana a partir de la rutina de pesas y del objetivo de
  // cardio activos. Las sesiones recomendadas se asignan a sus días y el resto
  // queda explícitamente como "Sin pesas" / "Sin cardio". Los días que el
  // usuario ya había personalizado conservan su sesión o actividad; solo las
  // áreas sincronizadas se reemplazan por la recomendación vigente.
  function syncPlanFromActiveConfigs(options) {
    options = options || {};
    var split = SPLIT_DAYS[options.split] ? options.split : routineConfig.split;
    var goal = CARDIO_GOALS[options.goal] ? options.goal : cardioConfig.goal;
    var syncWeights = options.weights !== false;
    var syncCardio = options.cardio !== false;
    var cardioAvailable = cardioIsEnabled();
    var weightsByDay = {}, cardioByDay = {};

    splitSessionSchedule(split, options).forEach(function (item) {
      var sessionSplit = item.split || split;
      weightsByDay[item.day] = 'routine:' + sessionSplit + ':' + item.session;
    });
    (SYNCED_CARDIO_WEEKDAYS[goal] || SYNCED_CARDIO_WEEKDAYS.fat_loss).forEach(function (wd) {
      cardioByDay[wd] = true;
    });

    var changed = false;
    for (var wd = 0; wd < 7; wd++) {
      var key = String(wd);
      var raw = weeklyPlan.weekdays[key];
      var currentEntry = buildPlanEntry(raw, wd, 'weekday');
      var currentWeightsVal = planWeightsValueOf(raw, currentEntry);
      var weightsVal;
      if (syncWeights || !raw) {
        weightsVal = weightsByDay[wd] || 'none';
      } else if (currentWeightsVal === 'auto') {
        // Un día con combinación manual conserva su sesión de pesas aunque
        // no sea uno de los días recomendados por la división.
        var comboPart = currentEntry.parts && currentEntry.parts.weights;
        weightsVal = (comboPart && comboPart.optionValue) ? comboPart.optionValue : 'none';
      } else {
        weightsVal = currentWeightsVal;
      }
      var currentCardioVal = planCardioValueOf(raw);
      var cardioVal;
      if (syncCardio || !raw) {
        cardioVal = (cardioAvailable && cardioByDay[wd]) ? 'goal:' + goal : 'none';
      } else {
        // "Auto" en un día ya configurado significa que el usuario quiere
        // cardio ese día: se fija el objetivo activo en vez de borrarlo.
        cardioVal = currentCardioVal === 'auto'
          ? (cardioAvailable ? 'goal:' + goal : 'none')
          : currentCardioVal;
      }
      var next = makeSyncedPlanEntry(weightsVal, cardioVal);
      if (JSON.stringify(raw || null) !== JSON.stringify(next)) changed = true;
      weeklyPlan.weekdays[key] = next;
    }

    // Un cambio de rutina u objetivo debe verse en toda la semana; los
    // ajustes por fecha concreta se retiran para que no oculten el nuevo plan.
    if (weeklyPlan.dates && Object.keys(weeklyPlan.dates).length) {
      weeklyPlan.dates = {};
      changed = true;
    }
    return changed;
  }

  function syncPlanForSplit(oldSplit, newSplit) {
    if (!newSplit || !SPLIT_DAYS[newSplit] || oldSplit === newSplit) return false;
    return syncPlanFromActiveConfigs({ split: newSplit, weights: true, cardio: false });
  }

  // Cambiar de objetivo rehace las sesiones de pesas con la división activa.
  // Así no quedan bloques sueltos de una división anterior mezclados con la
  // secuencia nueva (por ejemplo, un "Tirón B" de casa antes de un "Torso A").
  function syncPlanForRoutineGoal(oldGoal, newGoal) {
    var goal = newGoal || routineConfig.goal;
    if (!GOALS[goal] || (oldGoal && goal === oldGoal)) return false;
    // Una plantilla activa manda sobre el autogenerador hasta que el usuario
    // vuelva a elegir una división estándar.
    if (routineConfig.activeTemplateId) return false;
    return syncPlanFromActiveConfigs({ weights: true, cardio: false });
  }

  function syncPlanForCardio(oldGoal, newGoal) {
    var goal = newGoal || cardioConfig.goal;
    if (!CARDIO_GOALS[goal] || (oldGoal && goal === oldGoal)) return false;
    return syncPlanFromActiveConfigs({ goal: goal, weights: false, cardio: true });
  }

  function savePlanPair(scope, key, weightsVal, cardioVal) {
    var target = (scope === 'dates') ? weeklyPlan.dates : weeklyPlan.weekdays;
    var w = (typeof weightsVal === 'string' && weightsVal) ? weightsVal : 'auto';
    var c = (typeof cardioVal === 'string' && cardioVal) ? cardioVal : 'auto';
    if (w === 'auto' && c === 'auto') {
      delete target[key];
    } else {
      var mode = (w === 'none' && c === 'none') ? 'rest' :
        (w === 'none' ? 'cardio' : (c === 'none' ? 'routine' : (w !== 'auto' && c !== 'auto' ? 'combo' : 'routine')));
      var entry = {
        v: 2,
        mode: mode,
        name: (w !== 'auto' && w !== 'none') ? optionName(w) : '',
        weights: w,
        cardio: c
      };
      if (w.indexOf('template:') === 0) entry.templateId = w.slice(9);
      target[key] = entry;
    }
    if (scope === 'weekdays') clearPlanDateOverridesForWeekday(key);
    persistWeeklyPlan();
  }

  function savePlanValue(scope, key, value) {
    if (value === 'auto') savePlanPair(scope, key, 'auto', 'auto');
    else if (value === 'rest') savePlanPair(scope, key, 'none', 'none');
    else if (value === 'cardio') savePlanPair(scope, key, 'none', 'auto');
    else if (value === 'combo') savePlanPair(scope, key, 'auto', 'auto');
    else savePlanPair(scope, key, value, 'none');
  }

  function trainedOn(dateIso) {
    return isTrainedDate(dateIso);
  }

  // Devuelve la sesión de pesas que corresponde a una fecha concreta. Se usa
  // tanto para el botón de rutina finalizada como para detectar automáticamente
  // cuándo se completaron todos los ejercicios planificados.
  // `allowFallback` permite mostrar y finalizar la rutina disponible en días
  // sin pesas cuando el usuario pulsa "Mostrar ejercicios de todas formas".
  function getWeightsPlanForDate(dateIso, allowFallback) {
    var key = validIso(dateIso) ? dateIso : todayIso();
    var wd = dow(parse(key));
    var entry = resolvePlanEntry(key);
    if (!entry) return null;
    if (entry.mode === 'rest' && !allowFallback) return null;
    var weightsPart = entry.parts && entry.parts.weights;
    // En un día "Solo Cardio" la pestaña Pesas sigue mostrando una rutina
    // disponible y permite finalizarla si el usuario decide entrenar fuerza.
    if (!weightsPart && (entry.mode === 'cardio' || (allowFallback && entry.mode === 'rest'))) {
      weightsPart = weightsOptionForWeekday(wd) || defaultComboWeightsPart(wd);
    }
    if (!weightsPart) return null;

    var exSplit = weightsPart.split || routineConfig.split;
    var exDay = weightsPart.dayKey != null ? weightsPart.dayKey : wd;
    if (!SPLIT_DAYS[exSplit]) { exSplit = routineConfig.split; exDay = wd; }

    var templateDay = weightsPart.templateId ? templateExercisesForDay(weightsPart.templateId, wd) : null;
    var exercises = templateDay ? templateDay.exercises :
      getDayExercises(exSplit, exDay, routineConfig.equipment, routineConfig.goal);

    return {
      date: key,
      entry: entry,
      name: weightsPart.name || (templateDay && templateDay.name) || t('planRoutine'),
      exercises: exercises || []
    };
  }

  function liftsSummaryForDate(dateIso) {
    var out = {};
    liftsOnDate(dateIso).forEach(function (item) {
      var v = item.v || {};
      var raw = v.exerciseKey || v.ejercicio;
      var key = getCanonicalExerciseKey(raw);
      if (!key) return;
      if (!out[key]) out[key] = { series: 0, reps: 0, kg: 0, count: 0, name: v.ejercicio || raw || key };
      out[key].series += num(v.series);
      out[key].reps += num(v.series) * num(v.reps);
      out[key].kg += num(v.series) * num(v.reps) * num(v.kg);
      out[key].count += 1;
    });
    return out;
  }

  function plannedWeightsProgress(dateIso, plan) {
    var session = plan || getWeightsPlanForDate(dateIso);
    if (!session || !session.exercises.length) return { done: 0, total: 0, complete: false };
    var loggedMap = liftsSummaryForDate(dateIso);
    var done = 0;
    session.exercises.forEach(function (ex) {
      var key = getCanonicalExerciseKey(ex.key || ex.name);
      var logged = loggedMap[key];
      if (logged && logged.count > 0) done++;
    });
    return { done: done, total: session.exercises.length, complete: done === session.exercises.length };
  }

  function allPlannedWeightsDone(dateIso, plan) {
    var session = plan || getWeightsPlanForDate(dateIso);
    if (!session || !session.exercises.length) return false;
    var loggedMap = liftsSummaryForDate(dateIso);
    // Solo se completa cuando TODOS los ejercicios sugeridos tienen al menos
    // una serie registrada en la fecha activa.
    return session.exercises.every(function (ex) {
      var key = getCanonicalExerciseKey(ex.key || ex.name);
      var logged = loggedMap[key];
      return !!(logged && logged.count > 0);
    });
  }

  function finishRoutineButtonHtml(dateIso, planOverride) {
    var plan = planOverride || getWeightsPlanForDate(dateIso);
    if (!plan || !plan.exercises.length) return '';
    var isToday = dateIso === todayIso();
    var done = weightsDoneOn(dateIso);
    var record = days[dateIso];
    var label = done
      ? t(isToday ? 'finishRoutineDone' : 'finishRoutineDayDone')
      : t(isToday ? 'finishRoutineToday' : 'finishRoutineDay');
    var hint = '';
    var progressHtml = '';
    if (done && record && record.weightsDoneAuto) hint = t('finishRoutineAutoHint');
    else if (!done) {
      hint = t('finishRoutineHint');
      var progress = plannedWeightsProgress(dateIso, plan);
      if (progress.total) {
        var pct = Math.round(progress.done / progress.total * 100);
        progressHtml = '<div class="finish-routine-progress" role="status">' +
          '<span class="finish-routine-progress-text">' +
            esc((t('finishRoutineProgress') || '{done} / {total}')
              .replace('{done}', progress.done).replace('{total}', progress.total)) +
          '</span>' +
          '<span class="finish-routine-progress-bar" aria-hidden="true"><i style="width:' + pct + '%"></i></span>' +
        '</div>';
      }
    }

    return '<div class="finish-routine-wrap">' +
      progressHtml +
      '<button type="button" class="btn-finish-routine' + (done ? ' done' : '') + '"' +
        ' data-finish-routine="' + attr(dateIso) + '" aria-pressed="' + (done ? 'true' : 'false') + '">' +
        (done ? '<span class="finish-routine-check" aria-hidden="true">✓</span>' : '') +
        '<span>' + esc(label) + '</span>' +
      '</button>' +
      (hint ? '<p class="finish-routine-hint">' + esc(hint) + '</p>' : '') +
    '</div>';
  }

  function persistWeightsDone(dateIso, done, opts) {
    opts = opts || {};
    var record = days[dateIso];
    if (!record) {
      if (!done && !opts.optOut) return false;
      record = { date: dateIso, exercised: false };
    }

    record.weightsDone = !!done;
    if (done) {
      record.weightsDoneAt = Date.now();
      record.weightsDoneAuto = !!opts.auto;
      delete record.weightsDoneOptOut;
      var plan = getWeightsPlanForDate(dateIso);
      if (plan && plan.name) record.weightsRoutine = plan.name;
    } else {
      delete record.weightsDoneAt;
      delete record.weightsDoneAuto;
      delete record.weightsRoutine;
      if (opts.optOut) record.weightsDoneOptOut = true;
      else delete record.weightsDoneOptOut;
    }

    var hasOtherData = !!(record.exercised || num(record.km) || num(record.kcal) ||
      num(record.steps) || num(record.minutes) || hasMealContent(record) ||
      String(record.notes || '').trim() || String(record.entreno || '').trim() ||
      liftsOnDate(dateIso).length);
    if (!done && !hasOtherData) {
      if (Storage.deleteDay) Storage.deleteDay(days, dateIso);
      else { delete days[dateIso]; save(LS_DAYS, days); }
      return true;
    }

    if (Storage.saveDay) Storage.saveDay(days, dateIso, record);
    else { days[dateIso] = record; save(LS_DAYS, days); }
    return true;
  }

  // Marca la rutina al completar todos los ejercicios. Si una marca automática
  // deja de ser válida (por ejemplo al borrar una serie), se retira sola; una
  // marca manual del usuario nunca se borra automáticamente.
  function syncWeightsRoutineCompletion(dateIso) {
    var plan = getWeightsPlanForDate(dateIso);
    if (!plan || !plan.exercises.length) return false;
    var record = days[dateIso];
    var complete = allPlannedWeightsDone(dateIso, plan);
    if (complete) {
      // Si el usuario deshizo la marca, se respeta hasta que cambie la rutina
      // registrada (por ejemplo, al borrar o volver a añadir una serie).
      if (record && record.weightsDoneOptOut) return false;
      if (!record || record.weightsDone !== true) {
        persistWeightsDone(dateIso, true, { auto: true });
      }
      return true;
    }
    if (record && record.weightsDoneOptOut) {
      delete record.weightsDoneOptOut;
      if (Storage.saveDay) Storage.saveDay(days, dateIso, record);
      else { days[dateIso] = record; save(LS_DAYS, days); }
    }
    if (record && record.weightsDone === true && record.weightsDoneAuto) {
      persistWeightsDone(dateIso, false, { auto: true });
    }
    return false;
  }

  function toggleWeightsRoutineDone(dateIso) {
    var key = Storage.normalizeDate ? Storage.normalizeDate(dateIso) : (dateIso || todayIso());
    if (key > todayIso()) return;
    var next = !weightsDoneOn(key);
    persistWeightsDone(key, next, { auto: false, optOut: !next });
    render();
  }

  function renderCalendar() {
    var grid = $('calGrid');
    if (!grid) return;
    var base = calMonth || new Date(today().getFullYear(), today().getMonth(), 1, 12);
    var y = base.getFullYear(), m = base.getMonth();
    if ($('calTitle')) {
      $('calTitle').textContent = base.toLocaleDateString(LOCALE[curLang] || 'es-ES', { month: 'long', year: 'numeric' });
    }
    if ($('calWeekdays')) {
      var letters = t('weekLetters') || ['L', 'M', 'X', 'J', 'V', 'S', 'D'];
      $('calWeekdays').innerHTML = letters.map(function (l) { return '<span>' + esc(l) + '</span>'; }).join('');
    }
    var first = new Date(y, m, 1, 12), start = addDays(first, -dow(first));
    var ts = todayIso(), html = '';
    for (var i = 0; i < 42; i++) {
      var d = addDays(start, i), s = iso(d);
      var p = resolvePlanEntry(s);
      var kinds = trainingKindsFor(s);
      var trained = kinds.cardio || kinds.weights;
      var kindCls = kindClassFor(kinds);
      var cls = 'cal-day' + (d.getMonth() !== m ? ' other' : '') + (trained ? ' trained' : '') +
        (kindCls ? ' kind-' + kindCls : '') +
        (p.mode === 'rest' ? ' rest' : '') + (p.mode === 'combo' ? ' combo' : '') +
        (s === ts ? ' today' : '') + (s === selectedCalDate ? ' selected' : '');
      var mark = trained ? '✓' : (p.mode === 'rest' ? '–' : (p.mode === 'combo' ? '+' : '·'));
      var recorded = compactCardioSummary(days[s]);
      var kindLabel = kindLabelFor(kinds);
      var calLabel = p.name + (recorded ? ' · ' + recorded : '') +
        (kindLabel ? ' · ' + t('planLegendTrained') + ': ' + kindLabel : '') +
        ' · ' + mealsIngestedLabel(mealCountForDate(s));
      var kindDots = trained ? '<span class="cal-kinds" aria-hidden="true">' +
        (kinds.cardio ? '<i class="cal-kind cardio"></i>' : '') +
        (kinds.weights ? '<i class="cal-kind weights"></i>' : '') +
        '</span>' : '';
      html += '<button type="button" class="' + cls + '" data-cal-date="' + attr(s) + '"' +
        ' title="' + attr(calLabel) + '" aria-label="' + attr(fmtDate(s) + ' · ' + calLabel) + '"><span class="cal-num">' + d.getDate() + '</span>' +
        '<span class="cal-mark" aria-hidden="true">' + mark + '</span>' + kindDots + '</button>';
    }
    grid.innerHTML = html;
    renderCalendarDayEditor();
  }

  function renderCalendarDayEditor() {
    var box = $('calDayEditor');
    if (!box) return;
    if (!selectedCalDate) { box.hidden = true; return; }
    box.hidden = false;
    var wd = dow(parse(selectedCalDate));
    var override = weeklyPlan.dates[selectedCalDate];
    var raw = isOverrideActive(override) ? override : weeklyPlan.weekdays[wd];
    var entry = resolvePlanEntry(selectedCalDate);
    if ($('calDayLabel')) $('calDayLabel').textContent = fmtDate(selectedCalDate);
    if ($('calDayWeightsSelect')) $('calDayWeightsSelect').innerHTML = weightsOptionsHtml(planWeightsValueOf(raw, entry));
    if ($('calDayCardioSelect')) $('calDayCardioSelect').innerHTML = cardioOptionsHtml(planCardioValueOf(raw));
    if ($('calDayClear')) $('calDayClear').hidden = !weeklyPlan.dates[selectedCalDate];
    if ($('calDaySummary')) {
      var summary = t('planCurrent') + ': ' + entry.name;
      if (entry.parts && entry.parts.cardio && !entry.parts.cardio.isDiscipline) {
        var equipDetail = cardioPlanDetail(3);
        if (equipDetail) summary += ' (' + equipDetail + ')';
      }
      var recorded = compactCardioSummary(days[selectedCalDate]);
      if (recorded) summary += ' · ' + recorded;
      if (entry.source === 'auto') summary += ' · ' + t('planAuto');
      else if (entry.source === 'date') summary += ' · ' + t('planSpecificDay');
      if (trainedOn(selectedCalDate)) {
        summary += ' · ' + t('planLegendTrained');
        var selectedKind = kindLabelFor(trainingKindsFor(selectedCalDate));
        if (selectedKind) summary += ': ' + selectedKind;
      }
      $('calDaySummary').textContent = summary;
    }
    if ($('calDayMeals')) $('calDayMeals').textContent = mealsCountLine(selectedCalDate);
    if ($('calDayFinish')) {
      $('calDayFinish').innerHTML = selectedCalDate <= todayIso() ? finishRoutineButtonHtml(selectedCalDate) : '';
    }
  }

  // Un chip por parte del plan (pesas y cardio) evita concatenaciones largas
  // que antes se cortaban con "..." en la columna derecha del plan semanal.
  function weekPlanTagsHtml(entry) {
    var chips = [], parts = entry.parts || {};
    var cardioName = (parts.cardio && parts.cardio.name) ? parts.cardio.name : t('tabCardio');
    if (parts.weights && parts.weights.name) {
      chips.push({ label: parts.weights.name, title: parts.weights.name });
    }
    if (parts.cardio) {
      chips.push({
        label: parts.weights ? cardioName : (t('planSoloCardio') + ' · ' + cardioName),
        title: cardioName
      });
    }
    if (!chips.length) {
      var fallback = entry.name || t('planRestDay');
      chips.push({ label: fallback, title: fallback });
    }
    var cls = 'tag ' + (entry.mode === 'rest' ? 'no' : 'yes');
    return chips.map(function (chip) {
      return '<span class="' + cls + '" title="' + attr(chip.title) + '">' + esc(chip.label) + '</span>';
    }).join('');
  }

  function renderWeekPlanner() {
    var box = $('weekPlan');
    if (!box) return;
    var names = t('dayNames') || ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'];
    var monday = addDays(today(), -dow(today())), wdToday = dow(today());
    box.innerHTML = names.map(function (name, i) {
      var raw = weeklyPlan.weekdays[i];
      var entry = weekdayPlanEntry(i);
      var dateIso = iso(addDays(monday, i));
      var wVal = planWeightsValueOf(raw, entry);
      var cVal = planCardioValueOf(raw);
      return '<div class="week-plan-row' + (i === wdToday ? ' today' : '') + '">' +
        '<div class="week-plan-head">' +
          '<span class="plan-day">' + esc(name) + '</span>' +
          '<div class="week-plan-tags">' + weekPlanTagsHtml(entry) + '</div>' +
        '</div>' +
        '<div class="week-plan-controls">' +
          '<label class="week-plan-field">' +
            '<span>' + esc(t('tabWeights')) + '</span>' +
            '<select data-week-day="' + i + '" data-plan-part="weights" aria-label="' + attr(name + ' · ' + t('tabWeights')) + '">' +
              weightsOptionsHtml(wVal) + '</select>' +
          '</label>' +
          '<label class="week-plan-field">' +
            '<span>' + esc(t('tabCardio')) + '</span>' +
            '<select data-week-day="' + i + '" data-plan-part="cardio" aria-label="' + attr(name + ' · ' + t('tabCardio')) + '">' +
              cardioOptionsHtml(cVal) + '</select>' +
          '</label>' +
        '</div>' +
        '<span class="sr-only">' + esc(fmtDate(dateIso)) + '</span>' +
        '</div>';
    }).join('');
  }

  function renderTodayPlan() {
    var bar = $('todayPlanBar');
    if (!bar) return;
    var activeDate = (typeof currentDate === 'function') ? currentDate() : todayIso();
    var entry = resolvePlanEntry(activeDate);
    var tag = $('todayPlanTag'), info = $('todayPlanInfo'), btn = $('btnTodayPlanGo');
    var tagLabel = entry.mode === 'rest' ? t('planRest') :
      (entry.mode === 'combo' ? (t('tabWeights') + ' + ' + t('tabCardio')) :
        (entry.mode === 'cardio' ? t('planSoloCardio') : t('planRoutine')));
    if (tag) {
      tag.className = 'tag ' + (entry.mode === 'rest' ? 'no' : 'yes');
      tag.textContent = tagLabel;
    }
    if (info) {
      var parts = entry.parts || {};
      var sessionLabel = entry.name;
      var exNames = [];
      if (parts.weights) {
        var weightsPlan = getWeightsPlanForDate(activeDate);
        exNames = (weightsPlan && weightsPlan.exercises || []).map(function (ex) {
          var exObj = EX_NAME_MAP[ex.key];
          return exObj ? getExerciseName(ex.key, curLang) : (ex.name || ex.key);
        }).filter(Boolean);
      }
      if (entry.mode === 'combo' && parts.weights && parts.cardio) {
        sessionLabel = parts.weights.name + (exNames.length ? ' (' + exNames.join(', ') + ')' : '') +
          ' + ' + t('tabCardio') + ': ' + parts.cardio.name;
      } else if (entry.mode === 'routine' && parts.weights) {
        sessionLabel = parts.weights.name + (exNames.length ? ' (' + exNames.join(', ') + ')' : '');
      } else if (entry.mode === 'cardio' && parts.cardio) {
        sessionLabel = t('planSoloCardio') + ' · ' + parts.cardio.name;
      } else {
        sessionLabel = t('planRestDay');
      }
      var text = t('planTodayPrefix') + ': ' + sessionLabel;
      if (entry.source === 'date') text += ' · ' + t('planSpecificDay');
      else if (entry.auto) text += ' · ' + t('planAuto');
      if (trainedOn(activeDate)) text += ' · ' + t('planDoneToday');
      info.textContent = text;
    }
    if (btn) {
      btn.textContent = entry.mode === 'rest' ? t('btnViewPlan') :
        (entry.mode === 'cardio' ? t('tabCardio') : t('btnViewRoutine'));
      btn.setAttribute('data-plan-target', entry.mode === 'cardio' ? 'cardio' :
        (entry.mode === 'routine' || entry.mode === 'combo' ? 'pesas' : 'plan'));
    }
  }

  // Banner sutil que informa el estado del día según el Plan semanal.
  // No oculta nada: solo contextualiza la sesión que ya está visible.
  function planModeBannerHtml(tab) {
    var activeDate = (typeof currentDate === 'function') ? currentDate() : todayIso();
    var entry = resolvePlanEntry(activeDate);
    var parts = entry.parts || {};
    var message = '', target = '', action = '';
    if (tab === 'cardio') {
      if (parts.cardio) {
        message = t('planBannerCardioToday').replace('{cardio}', parts.cardio.name);
      } else if (parts.weights) {
        message = t('planBannerNoCardioWeights').replace('{weights}', parts.weights.name);
        target = 'pesas';
        action = t('planBannerGoWeights');
      } else {
        message = t('planBannerRestDay');
        target = 'plan';
        action = t('btnViewPlan');
      }
    } else if (tab === 'weights') {
      if (entry.mode === 'cardio') {
        message = t('planBannerNoWeightsCardio').replace('{cardio}', (parts.cardio && parts.cardio.name) || t('tabCardio'));
        target = 'cardio';
        action = t('planBannerGoCardio');
      } else {
        return '';
      }
    } else {
      return '';
    }
    return '<div class="plan-banner" role="status">' +
      '<span class="plan-banner-text">' + esc(message) + '</span>' +
      (target ? '<button type="button" class="btn-subtle plan-banner-go" onclick="window.PulseFit.showTab(\'' + target + '\')">' +
        esc(action) + '</button>' : '') +
    '</div>';
  }

  // El usuario puede desplegar la rutina/sesiones sugeridas aunque el Plan
  // semanal marque ese día como "Sin pesas", "Sin cardio" o descanso.
  function planCardIsExpanded(dateIso, kind) {
    if (planCardExpanded.date !== dateIso) {
      planCardExpanded = { date: dateIso, weights: false, cardio: false };
    }
    return !!planCardExpanded[kind];
  }

  function toggleTodayPlanCard(kind) {
    var activeDate = (typeof currentDate === 'function') ? currentDate() : todayIso();
    planCardIsExpanded(activeDate, kind);
    planCardExpanded[kind] = !planCardExpanded[kind];
    if (kind === 'cardio') renderSuggestedCardio();
    else renderTodayRoutine();
  }

  // Aviso limpio para los días en que el Plan semanal no asigna esa modalidad.
  function planSkipNoticeHtml(kind, entry, expanded) {
    var parts = (entry && entry.parts) || {};
    var message = '';
    if (entry && entry.mode === 'rest') {
      message = t('todayIsRestDay');
    } else if (kind === 'weights') {
      message = (parts.cardio && parts.cardio.name)
        ? t('todayNoWeightsCardio').replace('{cardio}', parts.cardio.name)
        : t('todayNoWeights');
    } else {
      message = (parts.weights && parts.weights.name)
        ? t('todayNoCardioWeights').replace('{weights}', parts.weights.name)
        : t('todayNoCardio');
    }
    var actions = [];
    if (kind === 'weights' && parts.cardio) {
      actions.push('<button type="button" class="btn-subtle plan-skip-go" onclick="window.PulseFit.showTab(\'cardio\')">' +
        esc(t('planBannerGoCardio')) + '</button>');
    } else if (kind === 'cardio' && parts.weights) {
      actions.push('<button type="button" class="btn-subtle plan-skip-go" onclick="window.PulseFit.showTab(\'pesas\')">' +
        esc(t('planBannerGoWeights')) + '</button>');
    }
    var toggleLabel = kind === 'weights'
      ? t(expanded ? 'hideExercises' : 'showExercisesAnyway')
      : t(expanded ? 'hideCardioSessions' : 'showCardioSessionsAnyway');
    actions.push('<button type="button" class="btn-subtle plan-skip-toggle"' +
      ' onclick="window.PulseFit.toggleTodayPlanCard(\'' + kind + '\')"' +
      ' aria-expanded="' + (expanded ? 'true' : 'false') + '">' +
      esc(toggleLabel) + '</button>');
    return '<div class="plan-skip-box" role="status">' +
      '<p class="plan-skip-title">' + esc(message) + '</p>' +
      '<div class="plan-skip-actions">' + actions.join('') + '</div>' +
    '</div>';
  }

  /* ---------- comparación de periodos ---------- */
  function weekRange(offset) {
    var monday = addDays(today(), -dow(today()) + (offset * 7));
    return { start: iso(monday), end: iso(addDays(monday, 6)) };
  }

  function monthRange(offset) {
    var now = today();
    var first = new Date(now.getFullYear(), now.getMonth() + offset, 1, 12);
    var last = new Date(now.getFullYear(), now.getMonth() + offset + 1, 0, 12);
    return { start: iso(first), end: iso(last) };
  }

  function periodStats(range) {
    var trained = {}, minutes = 0, volume = 0;
    Object.keys(days).forEach(function (date) {
      var r = days[date];
      if (!r || date < range.start || date > range.end) return;
      if (isTrainedDate(date)) trained[date] = 1;
      minutes += num(r.minutes);
    });
    Object.keys(lifts).forEach(function (id) {
      var v = lifts[id];
      if (!v || v.date < range.start || v.date > range.end) return;
      // Respeta un día de pesas desmarcado manualmente aunque tenga series.
      if (isTrainedDate(v.date)) trained[v.date] = 1;
      volume += num(v.series) * num(v.reps) * num(v.kg);
    });
    return { workouts: Object.keys(trained).length, minutes: minutes, volume: volume };
  }

  function deltaHtml(cur, prev, dec) {
    var diff = cur - prev;
    var cls = diff > 0 ? 'up' : (diff < 0 ? 'down' : 'flat');
    var sign = diff > 0 ? '+' : '';
    var pct = prev > 0 ? (diff / prev) * 100 : null;
    var pctText = pct != null ? (sign + fmt(pct, 0) + '%') : (cur > 0 ? t('compareNew') : '0%');
    return '<span class="delta ' + cls + '">' + sign + fmt(diff, dec) + ' · ' + pctText + '</span>';
  }

  function compareBlockHtml(title, cur, prev) {
    var rows = [
      { label: t('compareWorkouts'), key: 'workouts', dec: 0 },
      { label: t('compareCardioMin'), key: 'minutes', dec: 0 },
      { label: t('compareVolume'), key: 'volume', dec: 0 }
    ];
    var html = '<div class="compare-grid">' +
      '<div class="compare-head">' + esc(title) + '</div>' +
      '<div class="compare-head">' + esc(t('compareCurrent')) + '</div>' +
      '<div class="compare-head">' + esc(t('comparePrevious')) + '</div>' +
      '<div class="compare-head">' + esc(t('compareChange')) + '</div>';
    rows.forEach(function (row) {
      html += '<div class="compare-label">' + esc(row.label) + '</div>' +
        '<div class="compare-val">' + fmt(cur[row.key], row.dec) + '</div>' +
        '<div class="compare-prev">' + fmt(prev[row.key], row.dec) + '</div>' +
        '<div>' + deltaHtml(cur[row.key], prev[row.key], row.dec) + '</div>';
    });
    return html + '</div>';
  }

  function renderComparison() {
    if (!$('compareWeek') || !$('compareMonth')) return;
    $('compareWeek').innerHTML = compareBlockHtml(t('compareWeek'), periodStats(weekRange(0)), periodStats(weekRange(-1)));
    $('compareMonth').innerHTML = compareBlockHtml(t('compareMonth'), periodStats(monthRange(0)), periodStats(monthRange(-1)));
  }

  /* ---------- medidas corporales ---------- */
  var MEASURE_FIELDS = [
    { key: 'weight', label: 'labelWeight', mass: true },
    { key: 'waist', label: 'labelWaist', mass: false },
    { key: 'chest', label: 'labelChest', mass: false },
    { key: 'arms', label: 'labelArms', mass: false },
    { key: 'legs', label: 'labelLegs', mass: false }
  ];

  function loadMeasureUnit() {
    var raw = load(LS_MEASURE_UNIT);
    if (raw === 'lb' || (raw && raw.unit === 'lb')) return 'lb';
    return 'kg';
  }

  function saveMeasureUnit() {
    try { localStorage.setItem(LS_MEASURE_UNIT, measureUnit); } catch (e) {}
  }

  function convertMeasure(value, field, fromUnit, toUnit) {
    var n = num(value);
    if (!field.mass || fromUnit === toUnit) return n;
    return fromUnit === 'lb' ? (n * 0.45359237) : (n / 0.45359237);
  }

  function measuresAsc() {
    if (Storage.getMeasuresAsc) return Storage.getMeasuresAsc(measures);
    return Object.keys(measures).map(function (id) {
      var v = measures[id];
      return v ? { id: id, v: v } : null;
    }).filter(Boolean).sort(function (a, b) { return a.v.date < b.v.date ? -1 : (a.v.date > b.v.date ? 1 : 0); });
  }

  function measureSvg(points, unit) {
    if (points.length < 2) return '<p class="chart-empty">' + esc(t('measureChartEmpty')) + '</p>';
    var W = 600, H = 180, padX = 28, padY = 18;
    var values = points.map(function (p) { return p.value; });
    var min = Math.min.apply(null, values), max = Math.max.apply(null, values);
    if (min === max) { min -= 1; max += 1; }
    var range = max - min;
    var spanX = W - (padX * 2), spanY = H - (padY * 2);
    var coords = points.map(function (p, i) {
      return {
        x: padX + (points.length === 1 ? spanX / 2 : (i * spanX / (points.length - 1))),
        y: padY + spanY * (1 - (p.value - min) / range)
      };
    });
    var line = coords.map(function (c) { return c.x.toFixed(1) + ',' + c.y.toFixed(1); }).join(' ');
    var area = 'M ' + coords[0].x.toFixed(1) + ',' + (H - padY) + ' L ' + line + ' L ' +
      coords[coords.length - 1].x.toFixed(1) + ',' + (H - padY) + ' Z';
    var grid = [0, 0.5, 1].map(function (f) {
      var y = padY + (spanY * f);
      var val = max - (range * f);
      return '<line x1="' + padX + '" y1="' + y.toFixed(1) + '" x2="' + (W - padX) + '" y2="' + y.toFixed(1) +
        '" stroke="var(--line)" stroke-width="1" stroke-dasharray="3 4"/>' +
        '<text x="' + padX + '" y="' + (y - 4).toFixed(1) + '" fill="var(--muted)" font-size="10">' + esc(fmt(val, 1)) + '</text>';
    }).join('');
    var dots = coords.map(function (c, i) {
      return '<circle cx="' + c.x.toFixed(1) + '" cy="' + c.y.toFixed(1) + '" r="3.5" fill="var(--accent)" stroke="var(--surface)" stroke-width="1.5">' +
        '<title>' + esc(fmtDate(points[i].date) + ': ' + fmt(points[i].value, 1) + ' ' + unit) + '</title></circle>';
    }).join('');
    return '<svg viewBox="0 0 ' + W + ' ' + H + '" role="img" aria-label="' + attr(t('measureEvolution') + ' · ' + t('labelMeasureMetric')) + '">' +
      grid + '<path d="' + area + '" fill="var(--soft)" opacity=".7"/>' +
      '<polyline points="' + line + '" fill="none" stroke="var(--accent)" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"/>' +
      dots +
      '<text x="' + padX + '" y="' + (H - 3) + '" fill="var(--muted)" font-size="10" text-anchor="start">' + esc(fmtDate(points[0].date)) + '</text>' +
      '<text x="' + (W - padX) + '" y="' + (H - 3) + '" fill="var(--muted)" font-size="10" text-anchor="end">' + esc(fmtDate(points[points.length - 1].date)) + '</text>' +
      '</svg>';
  }

  function measureDeleteButton(id, date) {
    var label = esc(t('btnDelete') + ' ' + date);
    return '<div class="row-actions"><button type="button" class="icon-btn danger" data-del-measure="' + attr(id) +
      '" aria-label="' + label + '" title="' + esc(t('btnDelete')) + '">' + ICON_DELETE + '</button></div>';
  }

  function renderMeasures() {
    var unitSel = $('measureUnit');
    if (unitSel) unitSel.value = measureUnit;
    var dateEl = $('measureDate');
    if (dateEl && !dateEl.value) dateEl.value = todayIso();

    var list = measuresAsc();
    var last = list.length ? list[list.length - 1] : null;
    var prev = list.length > 1 ? list[list.length - 2] : null;

    var lastBox = $('measureLast');
    if (lastBox) {
      if (!last) {
        lastBox.innerHTML = '<p class="empty" style="padding:6px 0">' + esc(t('measureEmpty')) + '</p>';
      } else {
        var pills = MEASURE_FIELDS.filter(function (f) { return num(last.v[f.key]) > 0; }).map(function (f) {
          var unit = f.mass ? measureUnit : 'cm';
          var value = convertMeasure(last.v[f.key], f, last.v.unit || 'kg', measureUnit);
          var html = '<span class="measure-pill">' + esc(t(f.label)) + ': ' + fmt(value, 1) + ' ' + esc(unit) + '</span>';
          if (prev && num(prev.v[f.key]) > 0) {
            var before = convertMeasure(prev.v[f.key], f, prev.v.unit || 'kg', measureUnit);
            var diff = value - before;
            var cls = diff > 0 ? 'up' : (diff < 0 ? 'down' : '');
            if (diff !== 0) {
              html += '<span class="measure-pill ' + cls + '">' + (diff > 0 ? '+' : '') + fmt(diff, 1) + '</span>';
            }
          }
          return html;
        }).join('');
        lastBox.innerHTML = '<div class="measure-last-head"><strong>' + esc(t('measureLast')) + '</strong>' +
          '<span class="tag yes">' + esc(fmtDate(last.v.date)) + '</span></div>' +
          (pills ? '<div class="measure-pills">' + pills + '</div>' : '');
      }
    }

    var metricSel = $('measureMetric');
    if (metricSel) {
      var options = MEASURE_FIELDS.map(function (f) {
        var unit = f.mass ? measureUnit : 'cm';
        return '<option value="' + f.key + '"' + (measureMetric === f.key ? ' selected' : '') + '>' +
          esc(t(f.label) + ' (' + unit + ')') + '</option>';
      }).join('');
      if (metricSel.innerHTML !== options) metricSel.innerHTML = options;
    }

    var chartBox = $('measureChart');
    if (chartBox) {
      var field = MEASURE_FIELDS.filter(function (f) { return f.key === measureMetric; })[0] || MEASURE_FIELDS[0];
      var points = list.filter(function (it) { return num(it.v[field.key]) > 0; }).map(function (it) {
        return { date: it.v.date, value: convertMeasure(it.v[field.key], field, it.v.unit || 'kg', measureUnit) };
      }).slice(-MEASURE_CHART_LIMIT);
      chartBox.innerHTML = measureSvg(points, field.mass ? measureUnit : 'cm');
    }

    var listBox = $('measureList');
    if (listBox) {
      if (!list.length) {
        listBox.innerHTML = '<p class="empty">' + esc(t('measureEmpty')) + '</p>';
      } else {
        var cards = list.slice().reverse().map(function (it) {
          var v = it.v;
          var main = '<span class="hist-date">' + esc(fmtDate(v.date)) + '</span>' +
            '<span class="hist-metrics">' + MEASURE_FIELDS.filter(function (f) { return num(v[f.key]) > 0; }).map(function (f) {
              var value = convertMeasure(v[f.key], f, v.unit || 'kg', measureUnit);
              return histPill(t(f.label) + ' ' + fmt(value, 1) + (f.mass ? ' ' + measureUnit : ' cm'));
            }).join('') + '</span>';
          return histCard(main, '', measureDeleteButton(it.id, fmtDate(v.date)));
        });
        var shownCards = cards.slice(0, MEASURE_LIMIT).join('');
        var restCards = cards.slice(MEASURE_LIMIT).join('');
        listBox.innerHTML = shownCards + (restCards ? '<details class="hist-more-wrap"><summary class="hist-more">' +
          esc(compactDict().showMore) + ' (' + (cards.length - MEASURE_LIMIT) + ')</summary>' + restCards + '</details>' : '');
      }
    }
  }

  function handlePlanEvents() {
    if ($('calPrev')) $('calPrev').addEventListener('click', function () {
      var base = calMonth || new Date(today().getFullYear(), today().getMonth(), 1, 12);
      calMonth = new Date(base.getFullYear(), base.getMonth() - 1, 1, 12);
      renderCalendar();
    });
    if ($('calNext')) $('calNext').addEventListener('click', function () {
      var base = calMonth || new Date(today().getFullYear(), today().getMonth(), 1, 12);
      calMonth = new Date(base.getFullYear(), base.getMonth() + 1, 1, 12);
      renderCalendar();
    });
    if ($('calGrid')) $('calGrid').addEventListener('click', function (e) {
      var btn = e.target && e.target.closest ? e.target.closest('[data-cal-date]') : null;
      if (!btn) return;
      selectedCalDate = btn.getAttribute('data-cal-date');
      renderCalendar();
    });
    function saveCalDayFromSelectors() {
      if (!selectedCalDate) return;
      var wSel = $('calDayWeightsSelect');
      var cSel = $('calDayCardioSelect');
      savePlanPair('dates', selectedCalDate, wSel ? wSel.value : 'auto', cSel ? cSel.value : 'auto');
      cardioActivityManual = false;
      render();
    }
    if ($('calDayWeightsSelect')) $('calDayWeightsSelect').addEventListener('change', saveCalDayFromSelectors);
    if ($('calDayCardioSelect')) $('calDayCardioSelect').addEventListener('change', saveCalDayFromSelectors);
    if ($('calDayClear')) $('calDayClear').addEventListener('click', function () {
      if (!selectedCalDate) return;
      delete weeklyPlan.dates[selectedCalDate];
      cardioActivityManual = false;
      persistWeeklyPlan();
      render();
    });
    if ($('weekPlan')) $('weekPlan').addEventListener('change', function (e) {
      var sel = e.target && e.target.closest ? e.target.closest('[data-week-day]') : null;
      if (!sel) return;
      var wd = sel.getAttribute('data-week-day');
      var row = sel.closest ? sel.closest('.week-plan-row') : null;
      var wSel = row ? row.querySelector('[data-plan-part="weights"]') : null;
      var cSel = row ? row.querySelector('[data-plan-part="cardio"]') : null;
      savePlanPair('weekdays', wd, wSel ? wSel.value : 'auto', cSel ? cSel.value : 'auto');
      cardioActivityManual = false;
      render();
    });
    if ($('btnTodayPlanGo')) $('btnTodayPlanGo').addEventListener('click', function () {
      var mode = this.getAttribute('data-plan-target') || 'plan';
      showTab(mode === 'cardio' ? 'cardio' :
        (mode === 'pesas' || mode === 'routine' || mode === 'combo' ? 'pesas' : 'plan'));
    });
    if ($('measureUnit')) $('measureUnit').addEventListener('change', function (e) {
      measureUnit = e.target.value === 'lb' ? 'lb' : 'kg';
      saveMeasureUnit();
      renderMeasures();
    });
    if ($('measureMetric')) $('measureMetric').addEventListener('change', function (e) {
      measureMetric = e.target.value;
      renderMeasures();
    });
    if ($('measureForm')) $('measureForm').addEventListener('submit', function (e) {
      e.preventDefault();
      var ids = ['measureWeight', 'measureWaist', 'measureChest', 'measureArms', 'measureLegs'];
      var payload = { date: $('measureDate').value, unit: measureUnit };
      var any = false;
      ids.forEach(function (id) {
        var el = $(id);
        if (!el || el.value === '') return;
        var n = num(el.value);
        if (n > 0) { payload[id.replace('measure', '').toLowerCase()] = n; any = true; }
      });
      if (!any) { say('measureMsg', t('measureMissing'), true); return; }
      if (Storage.addMeasure) Storage.addMeasure(measures, payload);
      else {
        var id = payload.date + '-' + Math.random().toString(36).slice(2, 8);
        payload.ts = Date.now();
        measures[id] = payload;
        save(LS_MEASURES, measures);
      }
      ids.forEach(function (id) { $(id).value = ''; });
      $('measureDate').value = todayIso();
      render();
      say('measureMsg', t('measureSaved'));
    });
  }

  /* ---------- cardio ---------- */
  function cardioChipHtml(item) {
    var on = cardioConfig.equipment.indexOf(item.id) >= 0;
    return '<label class="equip-chip' + (on ? ' active' : '') + '" data-cardio-equip="' + item.id + '">' +
      '<input type="checkbox"' + (on ? ' checked' : '') + '><span>' + esc(t(item.i18nKey)) + '</span></label>';
  }

  function renderCardioConfigPanel() {
    var goalSel = $('cardioCfgGoal');
    if (goalSel && goalSel.value !== cardioConfig.goal) goalSel.value = cardioConfig.goal;

    var badge = $('cardioCfgBadge');
    if (badge) {
      badge.textContent = getCardioGoalName(cardioConfig.goal) + ' · ' + cardioConfig.equipment.length + ' ' + t('cardioEquipBadgeSuffix');
    }

    var chipsBox = $('cardioEquipChips');
    if (chipsBox) {
      // El HTML ya trae ambos subgrupos; se reconstruyen si faltaran.
      if (!chipsBox.querySelector('[data-cardio-chip-group="machines"]')) {
        chipsBox.innerHTML =
          '<section class="cardio-chip-subgroup">' +
            '<h4 data-i18n="cardioEquipGroupMachines">' + esc(t('cardioEquipGroupMachines')) + '</h4>' +
            '<div class="chip-group" data-cardio-chip-group="machines"></div>' +
          '</section>' +
          '<section class="cardio-chip-subgroup">' +
            '<h4 data-i18n="cardioEquipGroupActivities">' + esc(t('cardioEquipGroupActivities')) + '</h4>' +
            '<div class="chip-group" data-cardio-chip-group="activities"></div>' +
          '</section>';
      }
      ['machines', 'activities'].forEach(function (group) {
        var box = chipsBox.querySelector('[data-cardio-chip-group="' + group + '"]');
        if (!box) return;
        box.innerHTML = CARDIO_EQUIPMENT_INFO.filter(function (item) {
          return item.group === group;
        }).map(cardioChipHtml).join('');
      });
    }
  }

  window.prefillCardio = function (equipId, goalOverride) {
    var goalKey = (goalOverride && CARDIO_GOALS[goalOverride]) ? goalOverride : cardioConfig.goal;
    var goalDef = CARDIO_GOALS[goalKey] || CARDIO_GOALS.fat_loss;
    var equipName = getCardioEquipmentName(equipId, curLang);

    syncDateMirrors(currentDate());

    var actSel = $('cardioActivity');
    if (actSel) {
      var hasOpt = false;
      for (var i = 0; i < actSel.options.length; i++) {
        if (actSel.options[i].value === equipId) {
          hasOpt = true;
          break;
        }
      }
      if (!hasOpt) {
        var opt = document.createElement('option');
        opt.value = equipId;
        opt.textContent = equipName;
        actSel.appendChild(opt);
      }
      actSel.value = equipId;
      cardioActivityManual = true;
    }

    if ($('minutes')) $('minutes').value = goalDef.defaultMinutes;
    if ($('cardioIntensity')) $('cardioIntensity').value = goalDef.defaultIntensity;
    if ($('steps')) {
      $('steps').value = goalDef.defaultSteps || '';
    }
    if ($('ex')) $('ex').checked = true;
    // El detalle se construye solo con los selectores; las notas quedan libres.
    applyCardioDetailState(null);
    if ($('entreno')) $('entreno').value = '';

    showTab('cardio');
    var f = $('f');
    if (f) f.scrollIntoView({ behavior: 'smooth', block: 'center' });
    setTimeout(function () {
      if ($('minutes')) $('minutes').focus();
    }, 250);
  };

  function renderSuggestedCardio() {
    var body = $('cardioSuggestedBody');
    if (!body) return;

    var activeDate = (typeof currentDate === 'function') ? currentDate() : todayIso();
    var planEntry = resolvePlanEntry(activeDate);
    var plannedCardio = (planEntry && planEntry.parts && planEntry.parts.cardio) || null;
    var cardioScheduled = !!plannedCardio;
    var cardioExpanded = planCardIsExpanded(activeDate, 'cardio');
    var banner = cardioScheduled ? planModeBannerHtml('cardio') : '';
    var goalKey = (plannedCardio && plannedCardio.goal && CARDIO_GOALS[plannedCardio.goal]) ? plannedCardio.goal : cardioConfig.goal;
    var goalDef = CARDIO_GOALS[goalKey] || CARDIO_GOALS.fat_loss;
    var plannedAct = (plannedCardio && plannedCardio.activity) || '';

    var goalBadge = $('cardioGoalBadge');
    if (goalBadge) goalBadge.textContent = getCardioGoalName(goalKey);

    var targetBadge = $('cardioTargetBadge');
    if (targetBadge) {
      var targetText = t(goalDef.targetKey);
      targetBadge.textContent = targetText || (goalDef.targetDuration + ' · ' + getIntensityLabel(goalDef.targetIntensity));
    }

    // En días "Sin cardio" o de descanso las sesiones sugeridas quedan ocultas
    // hasta que el usuario pida verlas, para no confundirlo con el plan.
    if (!cardioScheduled && !cardioExpanded) {
      body.innerHTML = planSkipNoticeHtml('cardio', planEntry, false);
      return;
    }

    var goalDesc = t(goalDef.descKey);
    var descHtml = '<div class="today-rest-box" style="margin-top:10px"><p style="margin:0;font-size:13px;color:var(--fg)">' + esc(goalDesc) + '</p></div>';

    var equipList = cardioConfig.equipment.slice();
    if (plannedAct) {
      equipList = [plannedAct].concat(equipList.filter(function (id) { return id !== plannedAct; }));
    }

    var skipNotice = cardioScheduled ? '' : planSkipNoticeHtml('cardio', planEntry, true);

    if (!equipList.length) {
      body.innerHTML = skipNotice + banner + descHtml + '<p class="msg" style="margin:12px 0 4px">' + esc(t('noCardioEquipAvailable')) + '</p>';
      return;
    }

    var rowsHtml = equipList.map(function (equipId) {
      var equipName = getCardioEquipmentName(equipId, curLang);
      var protoText = getCardioProtocolText(equipId, goalKey, curLang);
      var targetStr = goalDef.targetDuration + ' · ' + getIntensityLabel(goalDef.targetIntensity);

      return '<div class="today-ex-row">' +
        '<div class="today-ex-left">' +
          '<div class="today-ex-title">' + esc(equipName) + '</div>' +
          (protoText ? '<div class="today-ex-meta">' + esc(protoText) + '</div>' : '') +
        '</div>' +
        '<div class="today-ex-right">' +
          '<span class="today-ex-target">' + esc(targetStr) + '</span>' +
          '<button type="button" class="btn-quick-log" onclick="window.prefillCardio(\'' + esc(equipId) + '\',\'' + esc(goalKey) + '\')">' + esc(t('btnLogExercise')) + '</button>' +
        '</div>' +
      '</div>';
    }).join('');

    body.innerHTML = skipNotice + banner + descHtml + '<div class="today-ex-list">' + rowsHtml + '</div>';
  }

  function renderCardioActivitySelect() {
    var sel = $('cardioActivity');
    if (!sel) return;
    var prevVal = sel.value;
    var activeDate = (typeof currentDate === 'function') ? currentDate() : todayIso();
    var planEntry = resolvePlanEntry(activeDate);
    var plannedAct = (planEntry && planEntry.parts && planEntry.parts.cardio && planEntry.parts.cardio.activity) || '';
    var shouldPrefillPlanned = !cardioActivityManual && (!editing || editing.type !== 'day') &&
      !(days[activeDate] && days[activeDate].activity) && !!plannedAct;
    var currentVal = shouldPrefillPlanned ? plannedAct : prevVal;

    var activeList = (cardioConfig.equipment.length ? cardioConfig.equipment : CARDIO_PRESETS.all).slice();
    // Las actividades alternativas siempre están disponibles, aunque el usuario
    // tenga una configuración anterior solo con máquinas.
    ALT_ACTIVITY_IDS.forEach(function (id) { if (activeList.indexOf(id) < 0) activeList.push(id); });
    if (plannedAct && plannedAct !== 'otro' && activeList.indexOf(plannedAct) < 0) {
      activeList.unshift(plannedAct);
    }

    var optionsHtml = activeList.map(function (id) {
      var name = getCardioEquipmentName(id, curLang);
      var isSel = (id === currentVal) ? ' selected' : '';
      return '<option value="' + esc(id) + '"' + isSel + '>' + esc(name) + '</option>';
    }).join('');

    if (currentVal && currentVal !== 'otro' && activeList.indexOf(currentVal) < 0) {
      optionsHtml = '<option value="' + esc(currentVal) + '" selected>' + esc(getCardioEquipmentName(currentVal, curLang)) + '</option>' + optionsHtml;
    }

    optionsHtml += '<option value="otro"' + (currentVal === 'otro' ? ' selected' : '') + '>' + esc(t('optOtherCardio')) + '</option>';
    sel.innerHTML = optionsHtml;
    if (currentVal && sel.value !== currentVal) sel.value = currentVal;
    syncCardioCustomField();
    if (sel.value !== prevVal) renderCardioDetailBuilder();
    updateKcalEstimate();
  }

  // Los días creados solo para marcar pesas no deben aparecer como "Descansó"
  // en el historial de cardio. Se conservan si además tienen datos de cardio,
  // comidas o notas.
  function hasCardioDayContent(r) {
    if (!r) return false;
    if (r.exercised || num(r.km) || num(r.kcal) || num(r.steps) || num(r.minutes)) return true;
    if (r.activity || r.intensity || r.distance || r.laps) return true;
    if (r.detailFields && (r.detailFields.activity ||
      (r.detailFields.values && Object.keys(r.detailFields.values).length))) return true;
    if (hasMealContent(r)) return true;
    return !!(String(r.notes || '').trim() || String(r.entreno || '').trim());
  }

  function renderWeekStrip() {
    var activeDate = (typeof currentDate === 'function') ? currentDate() : todayIso();
    var activeDay = parse(activeDate);
    var monday = addDays(activeDay, -dow(activeDay)), strip = '';
    var letters = t('weekLetters') || ['L', 'M', 'X', 'J', 'V', 'S', 'D'];
    var ts = todayIso();
    for (var i = 0; i < 7; i++) {
      var d = addDays(monday, i), s = iso(d);
      var entry = resolvePlanEntry(s);
      var kinds = trainingKindsFor(s);
      var done = kinds.cardio || kinds.weights;
      var planned = entry.mode !== 'rest';
      var cls = 'dot' + (done ? ' on' : (planned ? ' planned' : '')) +
        (s === ts ? ' today' : '') + (s === activeDate ? ' selected' : '') +
        (s > ts ? ' future' : '');
      var kindLabel = kindLabelFor(kinds);
      var label = fmtDate(s) + ' · ' + entry.name + (kindLabel ? ' · ' + kindLabel : '');
      strip += '<div class="wd"><div class="' + cls + '" title="' + attr(label) +
        '" aria-label="' + attr(label) + '">' + (done ? '✓' : '') + '</div>' + esc(letters[i] || '') + '</div>';
    }
    if ($('week')) $('week').innerHTML = strip;
  }

  function renderDays() {
    var ts = iso(today()), i, s;
    var activeDate = (typeof currentDate === 'function') ? currentDate() : ts;
    var activeDay = parse(activeDate);
    var keys = Object.keys(days).sort().filter(function (k) { return hasCardioDayContent(days[k]); });

    // Semana de la fecha seleccionada. Refleja el Plan semanal (borde) y las
    // sesiones ya registradas (relleno + ✓), sin ocultar datos.
    renderWeekStrip();

    // Racha: cuenta cardio, pesas finalizadas o ambas. Los días de descanso
    // programados mantienen la racha mientras la semana no supere 3 descansos.
    var trainedDates = collectTrainedDates();
    var streakStats = computeStreakStats();
    var streak = streakStats.current;
    var bestStreak = streakStats.best;

    var all = keys.map(function (k) { return days[k]; });
    var trained = trainedDates.length;
    var km = all.reduce(function (a, r) { return a + num(r.km); }, 0);
    var kcal = all.reduce(function (a, r) { return a + num(r.kcal); }, 0);
    var steps = all.reduce(function (a, r) { return a + num(r.steps); }, 0);
    var mins = all.reduce(function (a, r) { return a + num(r.minutes); }, 0);
    var withMeals = all.filter(hasMealContent).length;

    $('stats').innerHTML =
      tile(streak, streak === 1 ? t('streak1') : t('streakN'), t('streakRestNote')) +
      tile(bestStreak, t('bestStreak')) +
      tile(trained, trained === 1 ? t('workout1') : t('workoutN')) +
      tile(fmt(km, 2), t('totalKm')) +
      tile(fmt(kcal, 0), t('activeKcal')) +
      tile(fmt(steps, 0), t('steps')) +
      tile(fmt(mins, 0), t('cardioMinutes')) +
      tile(withMeals, withMeals === 1 ? t('mealsLogged1') : t('mealsLoggedN'));

    var lastDetailEl = $('lastCardioDetail');
    if (lastDetailEl) {
      var lastRecord = null;
      for (var li = keys.length - 1; li >= 0; li--) {
        if (days[keys[li]].entreno) { lastRecord = days[keys[li]]; break; }
      }
      if (lastRecord) {
        lastDetailEl.textContent = t('cdLastSession') + ': ' + (compactCardioSummary(lastRecord) || lastRecord.entreno || '');
        lastDetailEl.hidden = false;
      } else {
        lastDetailEl.textContent = '';
        lastDetailEl.hidden = true;
      }
    }

    // historial: una tarjeta compacta por día (máximo dos filas)
    if (!keys.length) { $('hist').innerHTML = '<p class="empty">' + esc(t('emptyHist')) + '</p>'; return; }
    var cards = keys.slice().reverse().map(function (k) {
      var r = days[k];
      var metrics = [];
      if (num(r.km)) metrics.push(histPill(fmt(num(r.km), 2) + ' ' + t('thKm')));
      if (num(r.kcal)) metrics.push(histPill(fmt(num(r.kcal), 0) + ' ' + t('thKcal')));
      if (num(r.steps)) metrics.push(histPill(fmt(num(r.steps), 0) + ' ' + t('steps')));
      if (num(r.minutes)) metrics.push(histPill(fmt(num(r.minutes), 0) + ' ' + t('thMin').toLowerCase()));
      var main = '<span class="hist-date">' + esc(fmtDate(k)) + '</span>' +
        '<span class="tag ' + (r.exercised ? 'yes' : 'no') + '">' + esc(r.exercised ? t('statusWorked') : t('statusRest')) + '</span>' +
        (metrics.length ? '<span class="hist-metrics">' + histMetricList(metrics) + '</span>' : '');
      var detail = histDetailText(compactCardioSummary(r), compactMealHtml(r));
      return histCard(main, histDetail(detail), actionButtons('day', k, fmtDate(k)));
    }).join('');
    $('hist').innerHTML = cards;
  }

  // El formulario de cardio solo gestiona sus propios campos. Las comidas
  // tienen su formulario independiente en la pestaña Comidas.
  var CARDIO_TEXT_IDS = ['entreno'];
  function clearForm(keepDate) {
    if (!keepDate) setWorkoutDate(todayIso(), { load: false });
    var date = currentDate();
    syncDateMirrors(date);
    ['km', 'kcal', 'steps', 'minutes', 'cardioLaps', 'cardioCustomActivity'].concat(CARDIO_TEXT_IDS).forEach(function (id) {
      if ($(id)) $(id).value = '';
    });
    if ($('kcal')) $('kcal').dataset.auto = '';
    $('ex').checked = true;
    if ($('cardioIntensity')) $('cardioIntensity').value = 'moderada';
    cardioActivityManual = false;
    if ($('cardioActivity') && $('cardioActivity').options.length) {
      $('cardioActivity').selectedIndex = 0;
    }
    renderCardioActivitySelect();
    syncCardioCustomField();
    updateKcalEstimate();
    applyCardioDetailState(null);
    if ($('gtype') && $('gtype').options.length) $('gtype').selectedIndex = 0;
    if ($('liftMuscleSelect')) $('liftMuscleSelect').value = 'all';
    if ($('gex')) $('gex').value = '';
    renderLiftExerciseSelect({ keepSelection: false });
    var goalDef = GOALS[routineConfig.goal] || GOALS.hypertrophy;
    if ($('gsets')) $('gsets').value = goalDef.defaultSets;
    if ($('greps')) $('greps').value = goalDef.defaultReps;
    if ($('gkg')) $('gkg').value = '';
    updateLiftWeightHint();
    var lastRecordNote = $('gLastRecordNote');
    if (lastRecordNote) lastRecordNote.style.display = 'none';
    say('msg', '');
  }
  function fillForm(k, opts) {
    opts = opts || {};
    var r = days[k]; if (!r) return;
    if ($('workoutDate') && currentDate() !== k) {
      $('workoutDate').value = k;
      updateWorkoutDateUI();
    }
    syncDateMirrors(k);
    ['km', 'kcal', 'steps', 'minutes'].forEach(function (id) { $(id).value = r[id] == null ? '' : r[id]; });
    if ($('cardioLaps')) $('cardioLaps').value = r.laps || r.distance || '';
    if ($('cardioCustomActivity')) $('cardioCustomActivity').value = r.customName || '';
    if ($('cardioCustomName')) $('cardioCustomName').value = r.customName || '';
    if ($('kcal')) $('kcal').dataset.auto = r.kcalAuto === false ? 'manual' : '';
    if ($('entreno')) {
      // `entreno` guarda el detalle compuesto; las notas van en `notes`.
      // Los registros antiguos sin `notes` mantienen su texto libre como nota.
      $('entreno').value = r.notes != null ? r.notes : (r.entreno || '');
    }
    $('ex').checked = !!r.exercised;
    if ($('cardioIntensity')) {
      $('cardioIntensity').value = r.intensity || 'moderada';
    }
    if ($('cardioActivity')) {
      if (r.activity) {
        var actSel = $('cardioActivity');
        var hasOpt = false;
        for (var i = 0; i < actSel.options.length; i++) {
          if (actSel.options[i].value === r.activity) {
            hasOpt = true;
            break;
          }
        }
        if (!hasOpt) {
          var opt = document.createElement('option');
          opt.value = r.activity;
          opt.textContent = getCardioEquipmentName(r.activity, curLang);
          actSel.insertBefore(opt, actSel.firstChild);
        }
        actSel.value = r.activity;
      } else {
        $('cardioActivity').selectedIndex = 0;
      }
    }
    applyCardioDetailState(r.detailFields || null);
    syncCardioCustomField();
    updateKcalEstimate();
    var msgKey = isPastDate(k) ? 'editingPastDay' : 'editingDay';
    say('msg', t(msgKey).replace('{date}', fmtDate(k)));
    if (opts.scroll !== false) $('f').scrollIntoView({ behavior: 'smooth', block: 'center' });
  }

  $('f').addEventListener('submit', function (e) {
    e.preventDefault();
    var date = currentDate(); if (!date) return;
    syncDateMirrors(date);
    var actId = $('cardioActivity') ? $('cardioActivity').value : '';
    var detailValues = collectDetailValues();
    if ($('cardioCustomName') && $('cardioCustomName').value) detailValues.activityName = detailValues.activityName || $('cardioCustomName').value.trim();
    if ($('cardioCustomActivity') && $('cardioCustomActivity').value) detailValues.activityName = detailValues.activityName || $('cardioCustomActivity').value.trim();
    var detailText = actId ? composeCardioDetail(actId, detailValues, curLang) : '';
    var notes = $('entreno') ? $('entreno').value.trim() : '';
    var r = {
      date: date,
      exercised: $('ex').checked,
      activity: actId,
      intensity: $('cardioIntensity') ? $('cardioIntensity').value : 'moderada',
      km: num($('km').value),
      kcal: num($('kcal').value),
      steps: num($('steps').value),
      minutes: num($('minutes').value),
      // Etapa 2: distancia/vueltas/series como texto libre y nombre de la
      // actividad personalizada, visibles en historial y copias de seguridad.
      distance: detailValues.activityDistance || '',
      customName: detailValues.activityName || '',
      kcalAuto: !!(detailValues && $('kcal') && $('kcal').dataset.auto !== 'manual' && num($('kcal').value) > 0),
      // El detalle compuesto se guarda en `entreno` para que historial y
      // estadísticas lo muestren sin cambios; `notes` conserva el texto extra.
      detailFields: { activity: actId, values: detailValues },
      entreno: detailText + (notes ? (detailText ? ' · ' : '') + notes : '')
    };
    if (notes) r.notes = notes;
    var wasEditingDay = editing && editing.type === 'day' ? editing.key : null;
    // El formulario de cardio no edita la marca de pesas ni las comidas: se
    // conservan las que ya existieran en la fecha de destino o en el registro
    // que se está moviendo.
    if (wasEditingDay && wasEditingDay !== date) {
      copyWeightsCompletion(r, days[wasEditingDay]);
      copyMealFields(r, days[wasEditingDay]);
    }
    copyWeightsCompletion(r, days[date]);
    copyMealFields(r, days[date]);
    if (wasEditingDay) {
      // Actualiza la clave exacta (y la mueve si se cambió la fecha al editar).
      if (Storage.updateDay) {
        Storage.updateDay(days, wasEditingDay, date, r);
      } else {
        if (wasEditingDay !== date) delete days[wasEditingDay];
        days[date] = r;
        save(LS_DAYS, days);
      }
    } else if (Storage.saveDay) {
      Storage.saveDay(days, date, r);
    } else {
      days[date] = r;
      save(LS_DAYS, days);
    }
    syncWeightsRoutineCompletion(date);
    if (wasEditingDay && wasEditingDay !== date) syncWeightsRoutineCompletion(wasEditingDay);
    if (editing && !wasEditingDay) setEditing(null);
    if (wasEditingDay) setEditing(null);
    clearForm(true);
    render();
    updateWorkoutDateUI();
    say('msg', t('savedDay').replace('{date}', fmtDate(date)));
  });

  /* ---------- pestaña Comidas ---------- */
  function mealValuesFromForm() {
    var values = {};
    MEAL_KEYS.forEach(function (key) {
      var el = $(key);
      var v = el ? String(el.value || '').trim() : '';
      if (v) values[key] = v;
    });
    return values;
  }

  function persistMealsForDate(date, values) {
    var existed = !!days[date];
    var record = existed ? Object.assign({}, days[date]) : { date: date };
    MEAL_KEYS.forEach(function (key) {
      if (values[key]) record[key] = values[key];
      else delete record[key];
    });
    // Guardar solo comidas no crea un día entrenado. Si ya no queda ningún
    // dato (ni comidas ni cardio/pesas), se elimina el registro vacío.
    if (!hasMealContent(record) && (!existed || !hasNonMealDayContent(date, record))) {
      if (Storage.deleteDay) Storage.deleteDay(days, date);
      else { delete days[date]; save(LS_DAYS, days); }
      return null;
    }
    if (Storage.saveDay) return Storage.saveDay(days, date, record);
    days[date] = record;
    save(LS_DAYS, days);
    return record;
  }

  function mealsSummaryItemsHtml(record) {
    return filledMealKeys(record).map(function (key) {
      return '<div class="meals-summary-item"><b>' + esc(t(key)) + '</b><span>' +
        esc(String(record[key]).trim()) + '</span></div>';
    }).join('');
  }

  function renderMealsSummary(date) {
    var box = $('mealsDaySummary');
    if (!box) return;
    var record = days[date];
    if (!record || !hasMealContent(record)) {
      box.innerHTML = '<p class="empty">' + esc(t('mealsEmptyDay')) + '</p>';
      return;
    }
    box.innerHTML = '<div class="meals-summary-card">' +
      '<div class="meals-summary-head">' +
        '<b>' + esc(fmtDate(date)) + '</b>' +
        '<span class="tag ' + (isTrainedDate(date) ? 'yes' : 'no') + '">' +
          esc(isTrainedDate(date) ? t('statusWorked') : t('statusRest')) +
        '</span>' +
      '</div>' +
      '<div class="meals-summary-items">' + mealsSummaryItemsHtml(record) + '</div>' +
    '</div>';
  }

  function renderMealsHistory() {
    var box = $('mealsHist');
    if (!box) return;
    var keys = Object.keys(days).filter(function (k) {
      return days[k] && hasMealContent(days[k]);
    }).sort().reverse();
    if (!keys.length) {
      box.innerHTML = '<p class="empty">' + esc(t('mealsHistEmpty')) + '</p>';
      return;
    }
    box.innerHTML = keys.map(function (k) {
      var record = days[k];
      var trained = isTrainedDate(k);
      var main = '<span class="hist-date">' + esc(fmtDate(k)) + '</span>' +
        '<span class="tag ' + (trained ? 'yes' : 'no') + '">' +
          esc(trained ? t('statusWorked') : t('statusRest')) +
        '</span>';
      return histCard(main, histDetail(compactMealHtml(record)), '');
    }).join('');
  }

  function renderMeals() {
    var date = currentDate();
    renderMealsSummary(date);
    renderMealsHistory();
  }

  function fillMealsForm(date) {
    var record = days[date] || {};
    if ($('mealsDate')) $('mealsDate').value = date;
    MEAL_KEYS.forEach(function (key) {
      if ($(key)) $(key).value = record[key] == null ? '' : record[key];
    });
    renderMealsSummary(date);
    say('mealsMsg', '');
  }

  if ($('mealsForm')) {
    $('mealsForm').addEventListener('submit', function (e) {
      e.preventDefault();
      var date = currentDate();
      if (!date) return;
      persistMealsForDate(date, mealValuesFromForm());
      render();
      say('mealsMsg', t('mealsSaved').replace('{date}', fmtDate(date)));
    });
  }

  if ($('btnResetMeals')) {
    $('btnResetMeals').addEventListener('click', function () {
      MEAL_KEYS.forEach(function (key) { if ($(key)) $(key).value = ''; });
      say('mealsMsg', t('mealsCleared'));
    });
  }

  $('reset').addEventListener('click', function () { clearForm(); });

  if ($('workoutDate')) {
    $('workoutDate').addEventListener('change', function () { setWorkoutDate(this.value, { scroll: false }); });
  }
  if ($('btnToday')) {
    $('btnToday').addEventListener('click', function () { setWorkoutDate(todayIso(), { scroll: false }); });
  }

  // Las acciones de historial se delegan en handleHistoryAction (ver arriba).

  if ($('cardioCfgGoal')) {
    $('cardioCfgGoal').addEventListener('change', function () {
      var oldGoal = cardioConfig.goal;
      cardioConfig.goal = this.value;
      saveCardioConfig();
      renderCardioConfigPanel();
      // Los días de cardio del Plan semanal toman el nuevo objetivo al
      // instante, incluyendo sus días recomendados de descanso total.
      if (syncPlanForCardio(oldGoal, cardioConfig.goal)) persistWeeklyPlan();
      renderCardioActivitySelect();
      renderPlanViews();
    });
  }

  if ($('btnCardioAllGym')) {
    $('btnCardioAllGym').addEventListener('click', function () {
      cardioConfig.equipment = CARDIO_PRESETS.all.slice();
      saveCardioConfig();
      renderCardioConfigPanel();
      renderSuggestedCardio();
      renderCardioActivitySelect();
      renderPlanViews();
    });
  }

  if ($('btnCardioHomeOutdoor')) {
    $('btnCardioHomeOutdoor').addEventListener('click', function () {
      cardioConfig.equipment = CARDIO_PRESETS.home_outdoor.slice();
      saveCardioConfig();
      renderCardioConfigPanel();
      renderSuggestedCardio();
      renderCardioActivitySelect();
      renderPlanViews();
    });
  }

  if ($('cardioEquipChips')) {
    $('cardioEquipChips').addEventListener('click', function (e) {
      var chip = e.target.closest('.equip-chip');
      if (!chip) return;
      var equipId = chip.getAttribute('data-cardio-equip');
      if (!equipId) return;
      var idx = cardioConfig.equipment.indexOf(equipId);
      if (idx >= 0) {
        if (cardioConfig.equipment.length > 1) {
          cardioConfig.equipment.splice(idx, 1);
        }
      } else {
        cardioConfig.equipment.push(equipId);
      }
      saveCardioConfig();
      renderCardioConfigPanel();
      renderSuggestedCardio();
      renderCardioActivitySelect();
      renderPlanViews();
    });
  }

  if ($('btnQuickFillCardio')) {
    $('btnQuickFillCardio').addEventListener('click', function () {
      var activeEntry = resolvePlanEntry(currentDate());
      var plannedCardio = activeEntry && activeEntry.parts && activeEntry.parts.cardio;
      var targetEquip = (plannedCardio && plannedCardio.activity) || (cardioConfig.equipment.length ? cardioConfig.equipment[0] : '');
      var targetGoal = (plannedCardio && plannedCardio.goal) || cardioConfig.goal;
      if (targetEquip) {
        window.prefillCardio(targetEquip, targetGoal);
        syncCardioCustomField();
        updateKcalEstimate();
      } else {
        say('msg', t('noCardioEquipAvailable'), true);
      }
    });
  }

  if ($('cardioActivity')) {
    $('cardioActivity').addEventListener('change', function () {
      cardioActivityManual = true;
      syncCardioCustomField();
      renderCardioDetailBuilder();
      updateKcalEstimate();
    });
  }

  ['minutes', 'cardioIntensity'].forEach(function (id) {
    if ($(id)) $(id).addEventListener('input', updateKcalEstimate);
  });
  if ($('kcal')) {
    $('kcal').addEventListener('input', function () { this.dataset.auto = 'manual'; updateKcalEstimate();
  if ($('cardioLaps')) { $('cardioLaps').addEventListener('input', updateKcalEstimate); $('cardioLaps').addEventListener('change', updateKcalEstimate); }
  if ($('cardioCustomName')) $('cardioCustomName').addEventListener('input', function(){ if($('cardioCustomActivity')) $('cardioCustomActivity').value = $('cardioCustomName').value; syncCardioCustomField(); updateKcalEstimate(); }); });
  }

  if ($('cardioDetailBuilder')) {
    $('cardioDetailBuilder').addEventListener('change', function (e) {
      var sel = e.target;
      if (!sel || !sel.id || sel.tagName !== 'SELECT') return;
      detailState[sel.id] = sel.value;
      var values = collectDetailValues();
      var group = getDetailGroup($('cardioActivity') ? $('cardioActivity').value : '');
      (CARDIO_DETAIL_FIELDS[group] || []).forEach(function (f) {
        var fieldEl = $(f.id + 'Field');
        if (fieldEl) fieldEl.hidden = !isDetailFieldVisible(f, values);
      });
      updateCardioDetailPreview();
    });
  }

  /* ---------- pesas ---------- */
  function syncTimerToGoal(goalKey) {
    var goalDef = GOALS[goalKey] || GOALS.hypertrophy;
    var sec = goalDef.rest;
    timerPreset = sec;
    if (!timerRunning) {
      timerLeft = sec;
      clearTimerRinging();
      updateTimerUI();
    }
    var btnSync = $('btnSyncTimerText');
    if (btnSync) btnSync.textContent = sec + 's ' + t('timerRest').toLowerCase();
    var restBadge = $('todayRestBadge');
    if (restBadge) restBadge.textContent = t('suggestedRestLabel') + ': ' + sec + 's';
  }

  function updateConfigBadge() {
    var badge = $('cfgBadge');
    if (badge) {
      badge.textContent = getGoalName(routineConfig.goal) + ' · ' + getSplitName(routineConfig.split);
    }
    var todayBadge = $('todaySplitBadge');
    if (todayBadge) {
      todayBadge.textContent = getSplitName(routineConfig.split) + ' · ' + getGoalName(routineConfig.goal);
    }
  }

  function renderConfigPanel() {
    var goalSel = $('cfgGoal');
    if (goalSel && goalSel.value !== routineConfig.goal) goalSel.value = routineConfig.goal;
    var splitSel = $('cfgSplit');
    if (splitSel && splitSel.value !== routineConfig.split) splitSel.value = routineConfig.split;

    updateConfigBadge();

    var chipsBox = $('equipChips');
    if (chipsBox) {
      chipsBox.innerHTML = EQUIPMENT_INFO.map(function (item) {
        var on = routineConfig.equipment.indexOf(item.id) >= 0;
        return '<label class="equip-chip' + (on ? ' active' : '') + '" data-equip="' + item.id + '">' +
          '<input type="checkbox"' + (on ? ' checked' : '') + '><span>' + esc(t(item.i18nKey)) + '</span></label>';
      }).join('');
    }
  }

  window.prefillExercise = function (key) {
    var exObj = EX_NAME_MAP[key];
    var name = getExerciseName(key, curLang);
    if (!exObj) {
      if ($('liftExerciseSelect')) $('liftExerciseSelect').value = CUSTOM_EXERCISE_VALUE;
      if ($('gex')) $('gex').value = name;
      updateCustomExerciseVisibility();
    } else {
      var groups = getExerciseLiftGroups(exObj);
      if ($('gtype')) $('gtype').value = groups[0] || 'casa';
      updateLiftWeightHint();
      if ($('liftMuscleSelect')) $('liftMuscleSelect').value = getLiftMuscleFilter(exObj);
      renderLiftExerciseSelect({ exerciseKey: key, keepSelection: false });
      if ($('gex')) $('gex').value = '';
      updateCustomExerciseVisibility();
    }
    syncDateMirrors(currentDate());
    autocompleteLastRecord(name, { keepEquipment: true });
    showTab('pesas');
    var gf = $('gf');
    if (gf) gf.scrollIntoView({ behavior: 'smooth', block: 'center' });
    setTimeout(function () {
      if ($('gkg')) $('gkg').focus();
    }, 250);
  };

  function renderTodayRoutine() {
    var body = $('todayRoutineBody');
    if (!body) return;

    var activeDate = (typeof currentDate === 'function') ? currentDate() : todayIso();
    var activeDay = parse(activeDate);
    var wd = dow(activeDay);
    var split = routineConfig.split;
    var goal = routineConfig.goal;
    var dayNames = t('dayNames') || [];
    // Misma resolución que usa el Calendario para cada fecha: el Plan semanal
    // define el modo real del día (solo pesos, solo cardio, ambos o descanso).
    var planEntry = resolvePlanEntry(activeDate);
    var weightsPart = (planEntry.parts && planEntry.parts.weights) || null;
    var cardioPart = (planEntry.parts && planEntry.parts.cardio) || null;

    updateConfigBadge();

    var goalDef = GOALS[goal] || GOALS.hypertrophy;
    var restBadge = $('todayRestBadge');
    if (restBadge) restBadge.textContent = t('suggestedRestLabel') + ': ' + goalDef.rest + 's';
    var btnSync = $('btnSyncTimerText');
    if (btnSync) btnSync.textContent = goalDef.rest + 's ' + t('timerRest').toLowerCase();
    var todayBadge = $('todaySplitBadge');
    if (todayBadge) {
      var badgeSplit = (weightsPart && weightsPart.split) || split;
      todayBadge.textContent = getSplitName(badgeSplit) + ' · ' + getGoalName(goal);
    }

    // Bloque de cardio de la pestaña Cardio; se añade al final cuando el día
    // combina pesas y cardio.
    function cardioBoxHtml(part) {
      var goalKey = (part && part.goal) || cardioConfig.goal;
      var goalName = getCardioGoalName(goalKey);
      var detail = cardioPlanDetail(3);
      return '<div class="today-rest-box" style="margin-top:10px">' +
        '<h3 style="color:var(--fg);font-size:15px;margin:0">' +
          esc((dayNames[wd] || '') + ' · ' + ((part && part.name) || cardioPlanName())) + '</h3>' +
        '<p class="msg" style="margin:4px 0 0">' + esc(t('planCardioAssigned') + ': ' + goalName + (detail ? ' · ' + detail : '')) + '</p>' +
        '<button type="button" class="btn-quick-log" style="margin-top:8px" onclick="window.PulseFit.showTab(\'cardio\')">' +
          esc(t('tabCardio')) + '</button>' +
        '</div>';
    }

    var weightsScheduled = !!weightsPart;
    var weightsExpanded = planCardIsExpanded(activeDate, 'weights');

    // En días "Sin pesas" o de descanso no se muestra la rutina por defecto:
    // solo un aviso claro con el acceso a Cardio y el botón para desplegarla.
    if (!weightsScheduled && !weightsExpanded) {
      body.innerHTML = planSkipNoticeHtml('weights', planEntry, false);
      return;
    }

    // Si el usuario decide entrenar fuerza igualmente, se usa la sesión que
    // correspondería a ese día o la primera disponible de la división activa.
    var displayWeightsPart = weightsPart;
    if (!displayWeightsPart) {
      displayWeightsPart = weightsOptionForWeekday(wd) || defaultComboWeightsPart(wd);
    }
    var exSplit = (displayWeightsPart && displayWeightsPart.split) || split;
    var exDay = (displayWeightsPart && displayWeightsPart.dayKey != null) ? displayWeightsPart.dayKey : wd;
    if (!SPLIT_DAYS[exSplit]) { exSplit = split; exDay = wd; }
    var templateDay = (displayWeightsPart && displayWeightsPart.templateId) ? templateExercisesForDay(displayWeightsPart.templateId, wd) : null;
    if (!templateDay && !displayWeightsPart && routineConfig.activeTemplateId) {
      templateDay = templateExercisesForDay(routineConfig.activeTemplateId, wd);
    }
    var sess = templateDay ? { name: templateDay.name, sub: templateDay.sub } :
      (getSplitSessionInfo(exSplit, exDay) || {});
    var dayExs = templateDay ? templateDay.exercises : getDayExercises(exSplit, exDay, routineConfig.equipment, goal);
    var assigned = !!(displayWeightsPart && displayWeightsPart.assigned);
    var displayName = (displayWeightsPart && displayWeightsPart.name) || sess.name || t('planRoutine');
    var subText = assigned ? t('planAssignedNote') : (sess.sub || '');
    var dayHeaderHtml = '<div style="margin-bottom:6px"><h3 style="color:var(--fg);font-size:15px;margin:0">' +
      esc((dayNames[wd] || '') + ' · ' + displayName) + '</h3><p class="rt-sub" style="margin:2px 0 6px">' +
      esc(subText) + '</p></div>';

    var html;
    if (!dayExs.length) {
      var emptyNote = assigned ? (t('planAssignedNote') + ' · ' + t('btnViewRoutine')) : t('noExercisesAvailable');
      html = dayHeaderHtml + '<p class="msg" style="margin:6px 0">' + esc(emptyNote) + '</p>';
    } else {
      var rowsHtml = dayExs.map(function (ex) {
        var exObj = EX_NAME_MAP[ex.key];
        var exName = exObj ? getExerciseName(ex.key, curLang) : (ex.name || ex.key);
        var muscleStr = exObj ? getMuscleName(exObj.muscle) : '';
        var equipStr = exObj && exObj.equipment && exObj.equipment.length ? exObj.equipment.map(getEquipmentName).join(' + ') : '';
        var metaStr = [muscleStr, equipStr].filter(Boolean).join(' · ');
        var repUnits = t('repUnits') || {};
        var unitSuffix = ex.perSide && repUnits.perSide ? ' ' + repUnits.perSide : '';
        var targetStr = ex.setsReps + unitSuffix;

        return '<div class="today-ex-row">' +
          '<div class="today-ex-left">' +
            '<div class="today-ex-title">' + esc(exName) + '</div>' +
            (metaStr ? '<div class="today-ex-meta">' + esc(metaStr) + '</div>' : '') +
          '</div>' +
          '<div class="today-ex-right">' +
            '<span class="today-ex-target">' + esc(targetStr) + '</span>' +
            '<button type="button" class="btn-quick-log" onclick="window.prefillExercise(\'' + esc(ex.key) + '\')">' + esc(t('btnLogExercise')) + '</button>' +
          '</div>' +
        '</div>';
      }).join('');
      html = dayHeaderHtml + '<div class="today-ex-list">' + rowsHtml + '</div>';
    }

    if (displayWeightsPart) {
      var planForFinish = weightsScheduled ? null : getWeightsPlanForDate(activeDate, true);
      html += finishRoutineButtonHtml(activeDate, planForFinish);
    }
    if (planEntry.mode === 'combo' && cardioPart) html += cardioBoxHtml(cardioPart);
    body.innerHTML = (weightsScheduled ? planModeBannerHtml('weights') : planSkipNoticeHtml('weights', planEntry, true)) + html;
  }

  function renderRoutine() {
    var wd = dow(today());
    var split = routineConfig.split;
    var goal = routineConfig.goal;
    var splitDays = SPLIT_DAYS[split] || [0];
    var isRestToday = splitDays.indexOf(wd) < 0;

    var sessToday = getSplitSessionInfo(split, wd);
    var headTemplate = isRestToday ? t('rtRest') : t('rtToday');
    $('rtHead').textContent = headTemplate.replace('{name}', sessToday.name);

    var note = (t('splitNotes') && t('splitNotes')[split]) || t('rtNote');
    $('rtNote').textContent = note;

    var dayNames = t('dayNames') || [];
    var repUnits = t('repUnits') || {};

    // Una plantilla cargada reemplaza la división activa en la vista de rutina.
    var activeTpl = routineConfig.activeTemplateId ? findTemplate(routineConfig.activeTemplateId) : null;
    if (activeTpl && activeTpl.sessions.length) {
      $('rtHead').textContent = t('rtToday').replace('{name}', activeTpl.name);
      $('rtGrid').innerHTML = activeTpl.sessions.map(function (s, idx) {
        var fallbackDay = t('templateSession').replace('{n}', String(idx + 1));
        var title = (s.dayKey != null && dayNames[s.dayKey]) ? dayNames[s.dayKey] : fallbackDay;
        var items = (s.exercises || []).map(function (ex) {
          var name = EX_NAME_MAP[ex.key] ? getExerciseName(ex.key, curLang) : (ex.name || ex.key);
          var suffix = EX_NAME_MAP[ex.key] && EX_NAME_MAP[ex.key].perSide && repUnits.perSide ? ' ' + repUnits.perSide : '';
          return '<li>' + esc(name) + ' <span>' + esc((ex.setsReps || '') + suffix) + '</span></li>';
        }).join('');
        if (!items) items = '<li style="color:var(--muted);list-style:none">' + esc(t('noExercisesAvailable')) + '</li>';
        return '<div class="rt' + (wd === s.dayKey ? ' today' : '') + '"><h3>' + esc(title + ' · ' + (s.name || activeTpl.name)) +
          '</h3><p class="rt-sub">' + esc(activeTpl.name) + '</p><ul>' + items + '</ul></div>';
      }).join('');
      return;
    }

    $('rtGrid').innerHTML = splitDays.map(function (k) {
      var sess = getSplitSessionInfo(split, k);
      var dayTitle = (dayNames[k] || '') + ' · ' + sess.name;
      var items = getDayExercises(split, k, routineConfig.equipment, goal);
      var itemsHtml = '';
      if (!items.length) {
        itemsHtml = '<li style="color:var(--muted);list-style:none">' + esc(t('noExercisesAvailable')) + '</li>';
      } else {
        itemsHtml = items.map(function (it) {
          var exName = getExerciseName(it.key, curLang);
          var unitSuffix = it.perSide && repUnits.perSide ? ' ' + repUnits.perSide : '';
          return '<li>' + esc(exName) + ' <span>' + esc(it.setsReps + unitSuffix) + '</span></li>';
        }).join('');
      }
      return '<div class="rt' + (wd === k ? ' today' : '') + '"><h3>' + esc(dayTitle) + '</h3><p class="rt-sub">' + esc(sess.sub) + '</p><ul>' + itemsHtml + '</ul></div>';
    }).join('');
  }

  /* ---------- ficha/modal de ejercicio (Etapa 2) ---------- */
  var activeExerciseDetailKey = null;

  function exerciseDisplayName(rawKey) {
    var key = getCanonicalExerciseKey(rawKey);
    return EX_NAME_MAP[key] ? getExerciseName(key, curLang) : String(rawKey || key);
  }

  // Enlace reutilizable en pesas, calendario del día, historial y progreso.
  function exerciseLink(rawKey, label) {
    var key = getCanonicalExerciseKey(rawKey || label);
    var text = label || exerciseDisplayName(key);
    return '<button type="button" class="exercise-link" data-ex-detail="' + attr(key) + '">' + esc(text) + '</button>';
  }

  function getExerciseLiftHistory(rawKey) {
    var key = getCanonicalExerciseKey(rawKey);
    if (!key) return [];
    var out = [];
    Object.keys(lifts || {}).forEach(function (id) {
      var v = lifts[id];
      if (!v) return;
      var k = getCanonicalExerciseKey(v.exerciseKey || v.ejercicio);
      if (k !== key) return;
      out.push({
        id: id, v: v, date: liftDate(v),
        series: num(v.series), reps: num(v.reps), kg: num(v.kg)
      });
    });
    out.sort(function (a, b) {
      if (a.date !== b.date) return a.date < b.date ? -1 : 1;
      return (num(a.v.ts) - num(b.v.ts)) || (a.id < b.id ? -1 : (a.id > b.id ? 1 : 0));
    });
    return out;
  }

  // Gráfico lineal limpio: eje de cargas, línea continua y un punto por fecha.
  function exerciseSvg(points) {
    if (points.length < 2) return '<p class="chart-empty">' + esc(t('measureChartEmpty')) + '</p>';
    var W = 520, H = 190, padX = 46, padY = 28;
    var values = points.map(function (p) { return p.kg; });
    var min = Math.min.apply(null, values), max = Math.max.apply(null, values);
    var span = max - min;
    if (span === 0) { min = Math.max(0, min - 5); max += 5; span = max - min; }
    var lo = Math.max(0, min - span * 0.12), hi = max + span * 0.12;
    function X(i) { return padX + i * (W - 2 * padX) / (points.length - 1); }
    function Y(v) { return padY + (hi - v) * (H - 2 * padY) / (hi - lo); }
    var grid = [0, 1, 2].map(function (i) {
      var val = lo + (hi - lo) * i / 2, y = Y(val);
      return '<line x1="' + padX + '" y1="' + y.toFixed(1) + '" x2="' + (W - padX) + '" y2="' + y.toFixed(1) +
        '" stroke="var(--line)" stroke-width="1" stroke-dasharray="3 4"/>' +
        '<text x="' + (padX - 6) + '" y="' + (y + 3).toFixed(1) + '" fill="var(--muted)" font-size="10" text-anchor="end">' +
        esc(fmt(val, 1)) + '</text>';
    }).join('');
    var coords = points.map(function (p, i) { return { x: X(i), y: Y(p.kg) }; });
    var line = coords.map(function (c) { return c.x.toFixed(1) + ',' + c.y.toFixed(1); }).join(' ');
    var dots = coords.map(function (c, i) {
      return '<circle cx="' + c.x.toFixed(1) + '" cy="' + c.y.toFixed(1) + '" r="3.5" fill="var(--accent)" stroke="var(--surface)" stroke-width="1.5">' +
        '<title>' + esc(fmtDate(points[i].date) + ': ' + fmt(points[i].kg, 1) + ' kg') + '</title></circle>';
    }).join('');
    return '<svg viewBox="0 0 ' + W + ' ' + H + '" role="img" aria-label="' + attr(t('measureEvolution') + ' · ' + exerciseDisplayName(activeExerciseDetailKey)) + '">' +
      grid + '<polyline points="' + line + '" fill="none" stroke="var(--accent)" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"/>' +
      dots +
      '<text x="' + padX + '" y="' + (H - 4) + '" fill="var(--muted)" font-size="10" text-anchor="start">' + esc(fmtDate(points[0].date)) + '</text>' +
      '<text x="' + (W - padX) + '" y="' + (H - 4) + '" fill="var(--muted)" font-size="10" text-anchor="end">' + esc(fmtDate(points[points.length - 1].date)) + '</text>' +
      '</svg>';
  }

  function renderExerciseDetail() {
    var modal = $('exerciseModal');
    if (!modal || !activeExerciseDetailKey) return;
    var list = getExerciseLiftHistory(activeExerciseDetailKey);
    var title = $('exerciseModalTitle');
    if (title) title.textContent = exerciseDisplayName(activeExerciseDetailKey);

    var pr = null, best = null, last = null, byDate = {}, dates = [];
    list.forEach(function (it) {
      if (!pr || it.kg > pr.kg || (it.kg === pr.kg && it.date > pr.date)) pr = it;
      if (!byDate[it.date]) { byDate[it.date] = { date: it.date, kg: 0, volume: 0, sets: 0 }; dates.push(it.date); }
      var day = byDate[it.date];
      var volume = it.series * it.reps * it.kg;
      if (it.kg > day.kg) day.kg = it.kg;
      day.volume += volume;
      day.sets += it.series;
      if (!best || day.volume > best.volume) best = { date: day.date, volume: day.volume };
      last = it;
    });

    var stats = [
      { label: t('exDetailPR'), value: pr ? fmt(pr.kg, 1) + ' kg' : '—' },
      { label: t('exDetailBestVolume'), value: best ? fmt(best.volume, 0) + ' kg' : '—' },
      { label: t('exDetailSessions'), value: String(dates.length) },
      { label: t('exDetailLastWeight'), value: last ? fmt(last.kg, 1) + ' kg' : '—' }
    ];
    var statsHtml = stats.map(function (s) {
      return '<div class="exercise-stat"><b>' + esc(s.value) + '</b><span>' + esc(s.label) + '</span></div>';
    }).join('');
    if ($('exerciseStats')) $('exerciseStats').innerHTML = statsHtml;
    if ($('exerciseModalStats')) { $('exerciseModalStats').innerHTML = statsHtml; $('exerciseModalStats').hidden = false; }
    var sub = $('exerciseModalSub');
    if (sub) sub.textContent = dates.length ? (dates.length + ' ' + t('exerciseSessions')) : t('exerciseNoHistory');

    var chartHtml = '';
    var chartEl = $('exerciseChart');
    if (chartEl) {
      chartHtml = dates.length ? buildExerciseProgressionSvg(dates.slice(-EX_HIST_LIMIT).map(function (d) { return { date: d, kg: byDate[d].kg }; })) :
        '<p class="msg" style="margin:8px 0">' + esc(t('emptyChart')) + '</p>';
      chartEl.innerHTML = chartHtml;
    }
    if ($('exerciseModalChart')) { $('exerciseModalChart').innerHTML = chartHtml || (chartEl ? chartEl.innerHTML : ''); $('exerciseModalChart').hidden = false; }

    var histHtml = '';
    if (!dates.length) {
      histHtml = '<p class="msg">' + esc(t('exerciseNoHistory')) + '</p>';
    } else {
      var dateCards = dates.slice().reverse().map(function (date) {
        var day = byDate[date];
        var metrics = [
          histPill(fmt(day.kg, 1) + ' kg', 'accent'),
          histPill(fmt(day.volume, 0) + ' kg'),
          histPill(fmt(day.sets, 0) + ' ' + t('seriesShort'))
        ];
        return histCard(
          '<span class="hist-date">' + esc(fmtDate(date)) + '</span><span class="hist-metrics">' + histMetricList(metrics) + '</span>',
          '', ''
        );
      });
      var firstCards = dateCards.slice(0, EX_HIST_LIMIT).join('');
      var restCards = dateCards.slice(EX_HIST_LIMIT).join('');
      histHtml = firstCards + (restCards ? '<details class="hist-more-wrap"><summary class="hist-more">' +
        esc(compactDict().showMore) + ' (' + (dateCards.length - EX_HIST_LIMIT) + ')</summary>' + restCards + '</details>' : '');
    }
    if ($('exerciseHistory')) $('exerciseHistory').innerHTML = histHtml;
    if ($('exerciseModalHistory')) { $('exerciseModalHistory').innerHTML = histHtml; $('exerciseModalHistory').hidden = false; }
  }

  function openExerciseDetail(rawKey, opener) {
    var key = getCanonicalExerciseKey(rawKey);
    if (!key) return;
    activeExerciseDetailKey = key;
    renderExerciseDetail();
    var modal = $('exerciseModal');
    if (modal) {
      modal.__pfDismiss = closeExerciseDetail;
      openDialog(modal, opener || document.activeElement, $('btnCloseExercise'));
    }
  }

  function closeExerciseDetail() {
    activeExerciseDetailKey = null;
    var modal = $('exerciseModal');
    if (modal) {
      modal.__pfDismiss = null;
      closeDialog(modal);
    }
  }

  document.querySelectorAll('[data-close-exercise]').forEach(function (btn) {
    btn.addEventListener('click', closeExerciseDetail);
  });
  document.addEventListener('click', function (e) {
    var link = e.target && e.target.closest ? e.target.closest('[data-ex-detail]') : null;
    if (!link) return;
    e.preventDefault();
    openExerciseDetail(link.getAttribute('data-ex-detail'), link);
  });
  if ($('btnExerciseDetail')) {
    $('btnExerciseDetail').addEventListener('click', function (e) {
      var key = (window.PulseFitCharts && window.PulseFitCharts.getSelectedExercise) ?
        window.PulseFitCharts.getSelectedExercise() : ($('chartExSelect') ? $('chartExSelect').value : '');
      openExerciseDetail(key || $('chartExSelect').value, e.currentTarget);
    });
  }

  function renderLifts() {
    var box = $('gHist'), marks = $('gMarks');
    var list = Object.keys(lifts).map(function (id) { return { id: id, v: lifts[id] }; }).filter(function (it) { return it.v; });
    if (!list.length) {
      box.innerHTML = '<p class="empty">' + esc(t('emptyLifts')) + '</p>';
      marks.innerHTML = '<p class="empty">' + esc(t('emptyMarks')) + '</p>';
      return;
    }
    list.sort(function (a, b) { return a.v.date < b.v.date ? 1 : a.v.date > b.v.date ? -1 : (a.v.ts || 0) - (b.v.ts || 0); });
    box.innerHTML = list.map(function (it) {
      var v = it.v, date = liftDate(v);
      var metrics = [histPill(fmt(num(v.series), 0) + '×' + fmt(num(v.reps), 0)), histPill(fmt(num(v.kg), 1) + ' kg')];
      var main = '<span class="hist-date">' + esc(fmtDate(date)) + '</span>' +
        '<span class="tag yes">' + esc(t('statusWorked')) + '</span>' +
        '<span class="hist-metrics">' + histMetricList(metrics) + '</span>';
      var detail = '<span>' + exerciseLink(v.exerciseKey || v.ejercicio, exerciseDisplayName(v.ejercicio)) +
        ' · ' + esc(getTypeLabel(v.tipo)) + '</span>';
      return histCard(main, detail, actionButtons('lift', it.id, v.ejercicio));
    }).join('');

    var best = {};
    list.forEach(function (it) {
      var v = it.v, k = String(v.ejercicio).trim().toLowerCase(), b = best[k], kg = num(v.kg);
      if (!b || kg > b.kg || (kg === b.kg && v.date > b.date)) best[k] = { name: v.ejercicio, kg: kg, reps: num(v.reps), date: v.date };
    });
    marks.innerHTML = Object.keys(best).sort().map(function (k) {
      var b = best[k];
      var main = '<span class="hist-date">' + exerciseLink(k, b.name) + '</span>' +
        '<span class="hist-metrics">' + histMetricList([
          histPill(fmt(b.kg, 1) + ' kg', 'accent'),
          histPill(fmt(b.reps, 0) + ' ' + t('thReps'))
        ]) + '</span>' +
        '<span class="hist-pill">' + esc(fmtDate(b.date)) + '</span>';
      return histCard(main, '', '');
    }).join('');
  }

  function renderGymTotals() {
    var dates = {}, names = {}, sets = 0, reps = 0, vol = 0, top = 0;
    Object.keys(lifts).forEach(function (id) {
      var v = lifts[id]; if (!v) return;
      var s = num(v.series), r = num(v.reps), k = num(v.kg);
      dates[v.date] = 1; names[String(v.ejercicio).trim().toLowerCase()] = 1;
      sets += s; reps += s * r; vol += s * r * k; if (k > top) top = k;
    });
    var nd = Object.keys(dates).length, ne = Object.keys(names).length;
    $('gstats').innerHTML =
      tile(nd, nd === 1 ? t('liftDay1') : t('liftDayN')) +
      tile(fmt(sets, 0), t('sets')) +
      tile(fmt(reps, 0), t('reps')) +
      tile(fmt(vol, 0) + ' kg', t('totalVolume')) +
      tile(ne, ne === 1 ? t('distinctEx1') : t('distinctExN')) +
      tile(fmt(top, 1) + ' kg', t('maxWeight'));
  }

  // Resumen del día seleccionado en Total. La fecha compartida permite revisar
  // días pasados y ver cuántos bloques de comida se registraron ese día.
  function renderTotalDaySummary() {
    var box = $('totalDaySummary');
    if (!box) return;
    var date = currentDate();
    var r = days[date];
    var kinds = trainingKindsFor(date);
    var trained = kinds.cardio || kinds.weights;
    var liftList = liftsOnDate(date);
    var mealKeys = filledMealKeys(r);
    var parts = [];
    var cardio = compactCardioSummary(r);
    if (cardio) parts.push(cardio);
    if (kinds.weights) {
      var weightsText = t('tabWeights');
      if (r && r.weightsRoutine) weightsText += ': ' + r.weightsRoutine;
      else if (liftList.length) {
        weightsText += ': ' + liftList.length + ' ' +
          (liftList.length === 1 ? t('exerciseSingular') : t('exercisePlural'));
      }
      parts.push(weightsText);
    }
    box.innerHTML = '<div class="meals-summary-card total-day-card">' +
      '<div class="meals-summary-head">' +
        '<b>' + esc(fmtDateFull(date)) + '</b>' +
        '<span class="tag ' + (trained ? 'yes' : 'no') + '">' +
          esc(trained ? t('statusWorked') : t('statusRest')) +
        '</span>' +
      '</div>' +
      '<p class="day-meals-count">' + esc(mealsCountLine(date)) + '</p>' +
      (mealKeys.length ? '<p class="sub">' + mealKeys.map(function (key) { return esc(t(key)); }).join(' · ') + '</p>' : '') +
      (parts.length ? '<p class="sub">' + esc(parts.join(' · ')) + '</p>' : '') +
    '</div>';
  }

  // Historial combinado de la pestaña Total: una fila-resumen por fecha con el
  // tipo de entrenamiento (Cardio, Pesas o Cardio + Pesas) y, debajo, las filas
  // individuales de pesas que conservan sus acciones de edición/borrado.
  function renderTotalHistory() {
    var box = $('allHist');
    if (!box) return;
    var rows = [];
    var dates = {};

    Object.keys(days).forEach(function (date) { if (days[date]) dates[date] = true; });
    Object.keys(lifts).forEach(function (id) {
      var v = lifts[id];
      if (v) dates[liftDate(v)] = true;
    });

    Object.keys(dates).sort().forEach(function (date) {
      var r = days[date];
      var kinds = trainingKindsFor(date);
      var trained = kinds.cardio || kinds.weights;
      var kindLabel = kindLabelFor(kinds);
      var kindCls = kindClassFor(kinds);
      var liftList = liftsOnDate(date);
      var metrics = [];

      if (r) {
        if (num(r.km)) metrics.push(histPill(fmt(num(r.km), 2) + ' ' + t('thKm')));
        if (num(r.kcal)) metrics.push(histPill(fmt(num(r.kcal), 0) + ' ' + t('thKcal')));
        if (num(r.minutes)) metrics.push(histPill(fmt(num(r.minutes), 0) + ' ' + t('thMin').toLowerCase()));
      }
      if (liftList.length) {
        var totalSets = liftList.reduce(function (sum, item) { return sum + num(item.v && item.v.series); }, 0);
        metrics.push(histPill(liftList.length + ' ' + (liftList.length === 1 ? t('exerciseSingular') : t('exercisePlural'))));
        if (totalSets) metrics.push(histPill(fmt(totalSets, 0) + ' ' + t('sets')));
      }

      var summary = r ? compactCardioSummary(r) : '';
      var detailParts = [];
      if (summary) detailParts.push(summary);
      if (r && r.weightsRoutine && kinds.weights) detailParts.push(t('tabWeights') + ': ' + r.weightsRoutine);
      var mealCountHtml = '<span class="hist-meals-count">' + esc(mealsCountLine(date)) + '</span>';
      var mealContentHtml = r ? compactMealHtml(r) : '';
      var mealsDetailHtml = mealCountHtml +
        (mealContentHtml ? '<span class="hist-sep"> · </span>' + mealContentHtml : '');
      var detail = histDetailText(detailParts.join(' · '), mealsDetailHtml);
      var mealsOnly = !trained && !liftList.length && !!(r && hasMealContent(r));
      var typeLabel = kindLabel || (liftList.length ? t('tabWeights') : (mealsOnly ? t('tabMeals') : t('tabCardio')));
      var typeClass = kindCls || (liftList.length ? 'weights' : (mealsOnly ? 'meals' : 'cardio'));
      var main = '<span class="hist-date">' + esc(fmtDate(date)) + '</span>' +
        '<span class="tag ' + (trained ? 'yes' : 'no') + '">' + esc(trained ? t('statusWorked') : t('statusRest')) + '</span>' +
        '<span class="tag kind kind-' + typeClass + '">' + esc(typeLabel) + '</span>' +
        (metrics.length ? '<span class="hist-metrics">' + histMetricList(metrics) + '</span>' : '');

      var hasDayData = !!(r && (r.exercised || r.weightsDone || hasMealContent(r) || num(r.km) ||
        num(r.kcal) || num(r.steps) || num(r.minutes) || String(r.entreno || '').trim() ||
        String(r.notes || '').trim()));
      // Un día solo de pesas desmarcado manualmente no necesita una fila-resumen:
      // sus series individuales siguen visibles debajo.
      if (!trained && !hasDayData) return;
      rows.push({
        date: date,
        ts: trained ? Number.MAX_SAFE_INTEGER : 0,
        html: histCard(main, histDetail(detail), hasDayData ? actionButtons('day', date, summary || fmtDate(date)) : '')
      });
    });

    Object.keys(lifts).forEach(function (id) {
      var v = lifts[id];
      if (!v) return;
      var date = liftDate(v);
      var name = String(v.ejercicio || '');
      var metrics = [histPill(fmt(num(v.series), 0) + '×' + fmt(num(v.reps), 0)), histPill(fmt(num(v.kg), 1) + ' kg')];
      var main = '<span class="hist-date">' + esc(fmtDate(date)) + '</span>' +
        '<span class="tag yes">' + esc(t('statusWorked')) + '</span>' +
        '<span class="tag kind">' + esc(t('tabWeights')) + '</span>' +
        '<span class="hist-metrics">' + histMetricList(metrics) + '</span>';
      rows.push({
        date: date,
        ts: num(v.ts),
        html: histCard(main,
          '<span>' + exerciseLink(v.exerciseKey || name, exerciseDisplayName(name)) +
            ' · ' + esc(getTypeLabel(v.tipo)) + '</span>',
          actionButtons('lift', id, name))
      });
    });

    if (!rows.length) {
      box.innerHTML = '<p class="empty">' + esc(t('emptyAllHist')) + '</p>';
      return;
    }
    rows.sort(function (a, b) {
      if (a.date !== b.date) return a.date < b.date ? 1 : -1;
      return b.ts - a.ts;
    });
    var firstRows = rows.slice(0, HIST_LIMIT).map(function (r) { return r.html; }).join('');
    var restRows = rows.slice(HIST_LIMIT).map(function (r) { return r.html; }).join('');
    box.innerHTML = firstRows + (restRows ? '<details class="hist-more-wrap"><summary class="hist-more">' +
      esc(compactDict().showMore) + ' (' + (rows.length - HIST_LIMIT) + ')</summary>' + restRows + '</details>' : '');
  }

  function autocompleteLastRecord(rawName, opts) {
    opts = opts || {};
    var noteEl = $('gLastRecordNote');
    if (!rawName) {
      if (noteEl) noteEl.style.display = 'none';
      return;
    }
    if (rawName === t('optCustomExercise') || rawName === t('optOtherExercise')) {
      $('gex').value = '';
      if (noteEl) noteEl.style.display = 'none';
      return;
    }
    var canKey = getCanonicalExerciseKey(rawName);
    var matchLifts = [];
    Object.keys(lifts).forEach(function (id) {
      var r = lifts[id];
      if (!r || !r.ejercicio) return;
      if (getCanonicalExerciseKey(r.ejercicio) === canKey || String(r.ejercicio).trim().toLowerCase() === rawName.trim().toLowerCase()) {
        matchLifts.push(r);
      }
    });

    if (matchLifts.length) {
      matchLifts.sort(function (a, b) {
        return a.date < b.date ? 1 : a.date > b.date ? -1 : (a.ts || 0) - (b.ts || 0);
      });
      var last = matchLifts[0];
      if (last.kg != null) $('gkg').value = num(last.kg) > 0 ? last.kg : '';
      if (last.reps != null) $('greps').value = last.reps;
      if (last.series != null) $('gsets').value = last.series;
      // Si el ejercicio viene del menú, el equipo ya está elegido: no lo pisamos.
      if (!opts.keepEquipment && last.tipo && $('gtype')) $('gtype').value = normalizeLiftGroup(last.tipo);
      updateLiftWeightHint();
      if (noteEl) {
        var hint = t('lastRecordHint')
          .replace('{sets}', last.series)
          .replace('{reps}', last.reps)
          .replace('{kg}', last.kg)
          .replace('{date}', fmtDate(last.date));
        noteEl.textContent = hint;
        noteEl.style.display = 'block';
      }
    } else {
      if (noteEl) noteEl.style.display = 'none';
      var goalDef = GOALS[routineConfig.goal] || GOALS.hypertrophy;
      if (!$('gsets').value) $('gsets').value = goalDef.defaultSets;
      if (!$('greps').value) $('greps').value = goalDef.defaultReps;
    }
  }

  function renderLiftMuscleSelect() {
    var sel = $('liftMuscleSelect');
    if (!sel) return;
    var prev = sel.value || 'all';
    sel.innerHTML = LIFT_MUSCLE_FILTERS.map(function (m) {
      var label = m === 'all' ? t('liftMuscleAll') : (m === 'brazos' ? t('liftMuscleBrazos') : getMuscleName(m));
      return '<option value="' + esc(m) + '">' + esc(label) + '</option>';
    }).join('');
    sel.value = prev;
  }

  // Ejercicios que el plan de hoy propone para la fecha activa. Se usan como
  // primer grupo del desplegable de registro rápido para que cambiar de plan,
  // división u objetivo se refleje también en las sugerencias de Pesas.
  function getPlanExerciseKeysForPicker() {
    var plan = getWeightsPlanForDate(currentDate());
    var keys = [];
    ((plan && plan.exercises) || []).forEach(function (ex) {
      var key = getCanonicalExerciseKey(ex.key || ex.name);
      if (!EX_NAME_MAP[key] || keys.indexOf(key) >= 0) return;
      keys.push(key);
    });
    return keys;
  }

  function renderLiftExerciseSelect(opts) {
    opts = opts || {};
    var sel = $('liftExerciseSelect');
    if (!sel) return;
    var equip = normalizeLiftGroup($('gtype') ? $('gtype').value : 'mancuernas');
    var muscle = $('liftMuscleSelect') ? $('liftMuscleSelect').value : 'all';
    var filtered = ALL_EXERCISES.filter(function (item) {
      return getExerciseLiftGroups(item).indexOf(equip) >= 0 && muscleMatchesFilter(item, muscle);
    });
    var planKeys = getPlanExerciseKeysForPicker();
    var planKeyMap = {};
    planKeys.forEach(function (key) { planKeyMap[key] = true; });

    var prev = sel.value;
    var html = '<option value="">' + esc(t('optSelectExercise')) + '</option>';
    if (planKeys.length) {
      html += '<optgroup label="' + attr(t('hTodayRoutine')) + '">';
      planKeys.forEach(function (key) {
        html += '<option value="' + esc(key) + '">' + esc(getExerciseName(key, curLang)) + '</option>';
      });
      html += '</optgroup>';
    }
    filtered.forEach(function (item) {
      if (planKeyMap[item.key]) return;
      html += '<option value="' + esc(item.key) + '">' + esc(getExerciseName(item.key, curLang)) + '</option>';
    });
    html += '<option value="' + CUSTOM_EXERCISE_VALUE + '">' + esc(t('optOtherExercise')) + '</option>';
    sel.innerHTML = html;

    var availableKeys = planKeys.concat(filtered.map(function (item) { return item.key; }));
    var chosen = opts.exerciseKey || (opts.keepSelection === false ? '' : prev);
    if (chosen && chosen !== CUSTOM_EXERCISE_VALUE && availableKeys.indexOf(chosen) < 0) {
      chosen = '';
    }
    sel.value = chosen;
    updateCustomExerciseVisibility();
  }

  function updateCustomExerciseVisibility() {
    var sel = $('liftExerciseSelect'), wrap = $('gexCustomWrap');
    if (!sel || !wrap) return;
    wrap.hidden = sel.value !== CUSTOM_EXERCISE_VALUE;
  }

  // El peso vacío solo es válido con la opción explícita "Peso corporal".
  function updateLiftWeightHint() {
    var hint = $('liftWeightHint');
    if (!hint) return;
    hint.hidden = !($('gtype') && $('gtype').value === 'peso_corporal');
  }

  // Sugerencias del campo libre: solo aparece cuando se elige "+ Otro ejercicio".
  function fillExList() {
    var list = $('gexlist');
    if (!list) return;
    var equip = normalizeLiftGroup($('gtype') ? $('gtype').value : 'mancuernas');
    var filtered = ALL_EXERCISES.filter(function (item) {
      return getExerciseLiftGroups(item).indexOf(equip) >= 0 && isExerciseAvailable(item.key, routineConfig.equipment);
    });
    list.innerHTML = filtered.map(function (item) {
      return '<option value="' + esc(getExerciseName(item.key, curLang)) + '"></option>';
    }).join('');
  }

  if ($('gtype')) {
    $('gtype').addEventListener('change', function () {
      renderLiftExerciseSelect({ keepSelection: false });
      fillExList();
      updateLiftWeightHint();
    });
  }
  if ($('liftMuscleSelect')) {
    $('liftMuscleSelect').addEventListener('change', function () {
      renderLiftExerciseSelect({ keepSelection: false });
    });
  }
  if ($('liftExerciseSelect')) {
    $('liftExerciseSelect').addEventListener('change', function () {
      updateCustomExerciseVisibility();
      if (this.value && this.value !== CUSTOM_EXERCISE_VALUE) {
        // Las sugerencias del plan pueden incluir material distinto al filtro
        // actual; al elegirlas, alineamos el equipo para que el registro sea
        // coherente (por ejemplo, un ejercicio de barra o peso corporal).
        var item = EX_NAME_MAP[this.value];
        var gtypeEl = $('gtype');
        if (item && gtypeEl) {
          var groups = getExerciseLiftGroups(item);
          var currentGroup = normalizeLiftGroup(gtypeEl.value);
          if (groups.length && groups.indexOf(currentGroup) < 0 && groups[0] !== currentGroup) {
            gtypeEl.value = groups[0];
            updateLiftWeightHint();
            renderLiftExerciseSelect({ exerciseKey: this.value });
            fillExList();
          }
        }
        autocompleteLastRecord(getExerciseName(this.value, curLang), { keepEquipment: true });
      } else {
        var noteEl = $('gLastRecordNote');
        if (noteEl) noteEl.style.display = 'none';
      }
    });
  }
  if ($('gex')) {
    $('gex').addEventListener('input', function () { autocompleteLastRecord(this.value); });
    $('gex').addEventListener('change', function () { autocompleteLastRecord(this.value); });
  }

  $('gf').addEventListener('submit', function (e) {
    e.preventDefault();
    var sel = $('liftExerciseSelect');
    var selectedKey = sel ? sel.value : '';
    var ex = '', exerciseKey = '';
    if (selectedKey === CUSTOM_EXERCISE_VALUE) {
      ex = $('gex') ? $('gex').value.trim() : '';
      if (!ex) { say('gmsg', t('missingCustomExercise'), true); return; }
    } else if (selectedKey && EX_NAME_MAP[selectedKey]) {
      exerciseKey = selectedKey;
      ex = getExerciseName(selectedKey, curLang);
    } else {
      say('gmsg', t('missingFields'), true);
      return;
    }
    var date = currentDate(), series = num($('gsets').value), reps = num($('greps').value);
    syncDateMirrors(date);
    if (!date || !ex) { say('gmsg', t('missingFields'), true); return; }
    if (series < 1 || reps < 1) { say('gmsg', t('missingSetsReps'), true); return; }
    // El peso numérico debe ser mayor a 0. Solo "Peso corporal" permite dejarlo
    // vacío (sin lastre externo); un 0 explícito también queda bloqueado.
    var kgRaw = $('gkg') ? String($('gkg').value).trim() : '';
    var bodyweight = $('gtype') && $('gtype').value === 'peso_corporal';
    var kg = parseFloat(kgRaw);
    if (kgRaw === '') {
      if (!bodyweight) {
        say('gmsg', t('weightMustBePositive'), true);
        if ($('gkg')) $('gkg').focus();
        return;
      }
      kg = 0;
    } else if (!isFinite(kg) || kg <= 0) {
      say('gmsg', t('weightMustBePositive'), true);
      if ($('gkg')) $('gkg').focus();
      return;
    }
    var payload = {
      tipo: $('gtype').value,
      ejercicio: ex,
      exerciseKey: exerciseKey,
      series: series,
      reps: reps,
      kg: kg,
      ts: Date.now()
    };
    var wasEditingLift = editing && editing.type === 'lift' ? editing.key : null;
    var previousLiftDate = (wasEditingLift && lifts[wasEditingLift]) ? liftDate(lifts[wasEditingLift]) : null;
    if (editing && !wasEditingLift) setEditing(null);
    var savedMsgKey = 'addedLift';
    if (wasEditingLift) {
      if (Storage.updateLift) {
        Storage.updateLift(lifts, wasEditingLift, date, payload);
      } else {
        var previous = lifts[wasEditingLift];
        if (previous) {
          var edited = { date: date };
          Object.keys(payload).forEach(function (k) { edited[k] = payload[k]; });
          edited.ts = previous.ts || Date.now();
          lifts[wasEditingLift] = edited;
          save(LS_LIFTS, lifts);
        }
      }
      savedMsgKey = 'updatedLift';
      setEditing(null);
    } else if (Storage.addLift) {
      Storage.addLift(lifts, date, payload);
    } else {
      var id = date + '-' + Math.random().toString(36).slice(2, 8);
      var record = { date: date };
      Object.keys(payload).forEach(function (k) { record[k] = payload[k]; });
      lifts[id] = record;
      save(LS_LIFTS, lifts);
    }
    syncWeightsRoutineCompletion(date);
    if (previousLiftDate && previousLiftDate !== date) syncWeightsRoutineCompletion(previousLiftDate);
    clearForm(true);
    render();
    updateWorkoutDateUI();
    say('gmsg', t(savedMsgKey).replace('{ex}', ex));
    if (!wasEditingLift) autocompleteLastRecord(ex);
  });

  // Las filas de pesas (gHist, selectedLifts y Total) usan el delegado global.

  if ($('cfgGoal')) {
    $('cfgGoal').addEventListener('change', function () {
      var oldGoal = routineConfig.goal;
      routineConfig.goal = this.value;
      saveConfig();
      syncTimerToGoal(this.value);
      // Rehace la semana con la división activa para no arrastrar sesiones de
      // otra rutina al cambiar el objetivo.
      if (syncPlanForRoutineGoal(oldGoal, this.value)) persistWeeklyPlan();
      var goalDef = GOALS[this.value] || GOALS.hypertrophy;
      $('gsets').value = goalDef.defaultSets;
      $('greps').value = goalDef.defaultReps;
      renderConfigPanel();
      renderRoutine();
      // Recalcula Plan de hoy, calendario, semana, rutina y cardio sugerido.
      renderPlanViews();
    });
  }

  if ($('cfgSplit')) {
    $('cfgSplit').addEventListener('change', function () {
      var oldSplit = routineConfig.split;
      routineConfig.split = this.value;
      if (this.value !== oldSplit) {
        delete routineConfig.activeTemplateId;
        delete routineConfig.name;
      }
      saveConfig();
      // Los días vinculados a la división anterior siguen el nuevo plan.
      if (syncPlanForSplit(oldSplit, this.value)) persistWeeklyPlan();
      renderConfigPanel();
      renderRoutine();
      renderPlanViews();
    });
  }

  if ($('btnQuickAllGym')) {
    $('btnQuickAllGym').addEventListener('click', function () {
      routineConfig.equipment = EQUIP_PRESETS.all.slice();
      saveConfig();
      renderConfigPanel();
      renderTodayRoutine();
      renderRoutine();
      fillExList();
    });
  }

  if ($('btnQuickHome')) {
    $('btnQuickHome').addEventListener('click', function () {
      routineConfig.equipment = EQUIP_PRESETS.home.slice();
      saveConfig();
      renderConfigPanel();
      renderTodayRoutine();
      renderRoutine();
      fillExList();
    });
  }

  if ($('btnQuickNoEquip')) {
    $('btnQuickNoEquip').addEventListener('click', function () {
      routineConfig.equipment = EQUIP_PRESETS.bodyweight.slice();
      saveConfig();
      renderConfigPanel();
      renderTodayRoutine();
      renderRoutine();
      fillExList();
    });
  }

  if ($('equipChips')) {
    $('equipChips').addEventListener('click', function (e) {
      var chip = e.target.closest('.equip-chip');
      if (!chip) return;
      var equipId = chip.getAttribute('data-equip');
      if (!equipId) return;
      var idx = routineConfig.equipment.indexOf(equipId);
      if (idx >= 0) {
        if (routineConfig.equipment.length > 1) {
          routineConfig.equipment.splice(idx, 1);
        }
      } else {
        routineConfig.equipment.push(equipId);
      }
      saveConfig();
      renderConfigPanel();
      renderTodayRoutine();
      renderRoutine();
      fillExList();
    });
  }

  if ($('btnSyncTimer')) {
    $('btnSyncTimer').addEventListener('click', function () {
      var goalDef = GOALS[routineConfig.goal] || GOALS.hypertrophy;
      startTimerWith(goalDef.rest);
    });
  }

  /* ---------- plantillas de rutinas (Etapa 2) ---------- */
  function findTemplate(id) {
    if (!id) return null;
    for (var i = 0; i < templates.length; i++) {
      if (templates[i].id === id) return templates[i];
    }
    return null;
  }

  function persistTemplates() {
    if (Storage.saveTemplates) Storage.saveTemplates(templates);
    else save(LS_TEMPLATES, templates);
    window.PulseFit.templates = templates;
  }

  //devuelve la sesión de una plantilla correspondiente a un día (lunes=0).
  function templateExercisesForDay(id, wd) {
    var tpl = findTemplate(id);
    if (!tpl || !tpl.sessions.length) return null;
    var sess = tpl.sessions.filter(function (s) { return s.dayKey === wd; })[0] || tpl.sessions[0];
    if (!sess) return null;
    return {
      name: sess.name || tpl.name,
      sub: tpl.name,
      exercises: (sess.exercises || []).map(function (ex) {
        return {
          key: ex.key,
          name: ex.name || (ex.key ? ex.key : ''),
          setsReps: ex.setsReps || ((ex.sets && ex.reps) ? (ex.sets + '×' + ex.reps) : ''),
          perSide: EX_NAME_MAP[ex.key] ? !!EX_NAME_MAP[ex.key].perSide : false
        };
      })
    };
  }

  function findRoutineObjectByName(name, value, depth) {
    if (!value || depth > 4) return null;
    if (Array.isArray(value)) {
      for (var i = 0; i < value.length; i++) {
        var foundItem = findRoutineObjectByName(name, value[i], depth + 1);
        if (foundItem) return foundItem;
      }
      return null;
    }
    if (typeof value !== 'object') return null;
    var isRoutine = !!(value.days || value.sessions || value.exercises || value.weekdays || value.rows || value.items);
    if (routineNameOf(value) === name && isRoutine) return value;
    var keys = ['days', 'sessions', 'weekdays', 'rows', 'items', 'exercises', 'routines',
      'customRoutines', 'savedRoutines', 'templates', 'routineTemplates'];
    for (var k = 0; k < keys.length; k++) {
      if (!value[keys[k]] || typeof value[keys[k]] !== 'object') continue;
      var found = findRoutineObjectByName(name, value[keys[k]], depth + 1);
      if (found) return found;
    }
    return null;
  }

  function getCustomRoutineByName(name) {
    var pf = window.PulseFit || {};
    var sources = [pf.customRoutines, pf.savedRoutines, pf.routineTemplates, pf.templates, pf.routines];
    for (var i = 0; i < sources.length; i++) {
      var found = findRoutineObjectByName(name, sources[i], 0);
      if (found) return found;
    }
    var foundStored = null;
    CUSTOM_ROUTINE_KEYS.forEach(function (key) {
      var found = findRoutineObjectByName(name, readStoredJson(key), 0);
      if (found && !foundStored) foundStored = found;
    });
    if (foundStored) return foundStored;
    try {
      for (var j = 0; j < localStorage.length; j++) {
        var key = localStorage.key(j);
        if (!key || CUSTOM_ROUTINE_KEYS.indexOf(key) >= 0) continue;
        if (!/(custom|saved|my)[_-]?(routines?|templates?)|(routines?|templates?)[_-]?(custom|saved|my)/i.test(key)) continue;
        var foundCustom = findRoutineObjectByName(name, readStoredJson(key), 0);
        if (foundCustom) return foundCustom;
      }
    } catch (e) {}
    return null;
  }

  function templateExerciseFrom(raw) {
    if (!raw || typeof raw !== 'object') return null;
    var key = String(raw.key || raw.exerciseKey || '').slice(0, 80);
    var name = String(raw.name || raw.ejercicio || raw.exerciseName || '').trim().slice(0, 120);
    if (!name && key) name = EX_NAME_MAP[key] ? getExerciseName(key, curLang) : key;
    if (!name) return null;
    var sets = num(raw.sets != null ? raw.sets : raw.series);
    var reps = num(raw.reps);
    var setsReps = String(raw.setsReps || '').trim().slice(0, 40) ||
      (sets && reps ? (fmt(sets, 0) + '×' + fmt(reps, 0)) : '');
    return { key: key, name: name, sets: sets, reps: reps, setsReps: setsReps };
  }

  function normalizeTemplateSessions(sessions) {
    var out = [];
    (sessions || []).forEach(function (s) {
      if (!s || typeof s !== 'object') return;
      var exercises = (s.exercises || []).map(templateExerciseFrom).filter(Boolean);
      if (!exercises.length) return;
      var rawDay = s.dayKey;
      var dayKey = (rawDay != null && /^\d+$/.test(String(rawDay))) ? +rawDay : null;
      out.push({
        dayKey: (dayKey != null && dayKey >= 0 && dayKey <= 6) ? dayKey : null,
        name: String(s.name || '').trim().slice(0, 80),
        exercises: exercises
      });
    });
    return out;
  }

  function sessionsFromSplit(splitKey, onlyDayKey) {
    if (!SPLIT_DAYS[splitKey]) splitKey = routineConfig.split;
    var dayKeys = (SPLIT_DAYS[splitKey] || []).slice().sort(function (a, b) { return (+a) - (+b); });
    if (onlyDayKey != null) dayKeys = dayKeys.filter(function (d) { return d === +onlyDayKey; });
    return normalizeTemplateSessions(dayKeys.map(function (dayKey) {
      var sess = getSplitSessionInfo(splitKey, dayKey) || {};
      var exercises = getDayExercises(splitKey, dayKey, routineConfig.equipment, routineConfig.goal).map(function (it) {
        var pieces = /^(\d+)\s*[x×]\s*(\d+)/.exec(it.setsReps || '');
        return {
          key: it.key,
          name: getExerciseName(it.key, curLang),
          sets: pieces ? +pieces[1] : 0,
          reps: pieces ? +pieces[2] : 0,
          setsReps: it.setsReps
        };
      });
      return { dayKey: dayKey, name: sess.name || '', exercises: exercises };
    }));
  }

  function sessionsFromRoutineObject(obj) {
    if (!obj || typeof obj !== 'object') return [];
    var raw = [];
    if (Array.isArray(obj.sessions)) {
      raw = obj.sessions;
    } else if (obj.days && typeof obj.days === 'object') {
      raw = Object.keys(obj.days).map(function (k) {
        var s = obj.days[k], day = /^\d+$/.test(k) ? +k : null;
        if (Array.isArray(s)) return { dayKey: day, name: '', exercises: s };
        if (!s || typeof s !== 'object') return null;
        var dayKey = (s.dayKey != null) ? s.dayKey : day;
        return { dayKey: dayKey, name: s.name || '', exercises: s.exercises || [] };
      }).filter(Boolean);
    } else if (Array.isArray(obj.exercises)) {
      raw = [{ dayKey: null, name: routineNameOf(obj) || '', exercises: obj.exercises }];
    } else if (Array.isArray(obj.rows) || Array.isArray(obj.items)) {
      raw = [{ dayKey: null, name: routineNameOf(obj) || '', exercises: obj.rows || obj.items }];
    }
    return normalizeTemplateSessions(raw);
  }

  function sessionsFromSource(value) {
    value = String(value || 'current');
    if (value === 'current') return sessionsFromSplit(routineConfig.split);
    var match = /^routine:([^:]+):(\d+)$/.exec(value);
    if (match) return sessionsFromSplit(match[1], +match[2]);
    if (value.indexOf('split:') === 0) return sessionsFromSplit(value.slice(6));
    if (value.indexOf('template:') === 0) {
      var tpl = findTemplate(value.slice(9));
      return tpl ? normalizeTemplateSessions(tpl.sessions) : [];
    }
    var byName = templates.filter(function (t) { return t.name.toLocaleLowerCase() === value.toLocaleLowerCase(); })[0];
    if (byName) return normalizeTemplateSessions(byName.sessions);
    var opt = findRoutineOption(value);
    var custom = getCustomRoutineByName((opt && opt.name) || value);
    return custom ? sessionsFromRoutineObject(custom) : [];
  }

  function getTemplateSourceCatalog() {
    var out = [{ value: 'current', name: t('templateCurrent') }];
    getRoutineOptionCatalog().forEach(function (opt) {
      var exists = out.some(function (o) { return o.value === opt.value; });
      if (!exists) out.push({ value: opt.value, name: opt.name });
    });
    return out;
  }

  function renderTemplateSources() {
    var catalog = getTemplateSourceCatalog();
    var sourceSel = $('templateSource');
    if (sourceSel) {
      var current = sourceSel.value || 'current';
      sourceSel.innerHTML = catalog.map(function (opt) {
        return '<option value="' + attr(opt.value) + '"' + (opt.value === current ? ' selected' : '') + '>' +
          esc(opt.name) + '</option>';
      }).join('');
    }
    var planSel = $('planTemplateSelect');
    if (planSel) {
      var selected = planSel.value;
      var html = templates.map(function (tpl) {
        return '<option value="' + attr(tpl.id) + '"' + (tpl.id === selected ? ' selected' : '') + '>' +
          esc(tpl.name) + '</option>';
      }).join('');
      planSel.innerHTML = html || '<option value="">' + esc(t('templatesEmpty')) + '</option>';
    }
  }

  function templateListHtml(includeApplyDay) {
    if (!templates.length) return '<p class="empty">' + esc(t('templatesEmpty')) + '</p>';
    return templates.map(function (tpl) {
      var exCount = tpl.sessions.reduce(function (sum, s) { return sum + (s.exercises || []).length; }, 0);
      var sessionCount = tpl.sessions.length;
      var meta = sessionCount + ' ' + t(sessionCount === 1 ? 'sessionSingular' : 'sessionPlural') + ' · ' +
        exCount + ' ' + t(exCount === 1 ? 'exerciseSingular' : 'exercisePlural') +
        (tpl.source ? ' · ' + tpl.source : '');
      return '<div class="template-item" data-template-id="' + attr(tpl.id) + '">' +
        '<div class="template-item-main"><span class="template-name">' + esc(tpl.name) + '</span>' +
        '<span class="template-meta">' + esc(meta) + '</span></div>' +
        '<div class="actions">' +
          '<button type="button" class="btn-subtle" data-tpl-action="apply">' + esc(t('templateApply')) + '</button>' +
          (includeApplyDay ? '<button type="button" class="btn-subtle" data-tpl-action="apply-day">' + esc(t('btnApplyPlanTemplateDay')) + '</button>' : '') +
          '<button type="button" class="btn-subtle" data-tpl-action="apply-week">' + esc(t('templateApplyWeek')) + '</button>' +
          '<button type="button" class="btn-subtle" data-tpl-action="duplicate">' + esc(t('templateDuplicate')) + '</button>' +
          '<button type="button" class="btn-subtle" data-tpl-action="rename">' + esc(t('templateRename')) + '</button>' +
          '<button type="button" class="btn-subtle danger" data-tpl-action="delete">' + esc(t('templateDelete')) + '</button>' +
        '</div></div>';
    }).join('');
  }

  function renderTemplateDaySelect() {
    var sel = $('templateDaySelect');
    if (!sel) return;
    var names = t('dayNames') || ['Lunes','Martes','Miércoles','Jueves','Viernes','Sábado','Domingo'];
    var curIdx = parseInt(sel.value, 10);
    var cur = (sel.value !== '' && isFinite(curIdx) && curIdx >= 0 && curIdx < names.length) ? String(curIdx) : String(dow(today()));
    sel.innerHTML = names.map(function(n,i){ return '<option value="'+i+'">'+esc(n)+'</option>'; }).join('');
    sel.value = cur;
  }
  function renderTemplates() {
    renderTemplateSources();
    renderTemplateDaySelect();
    if ($('templateList')) $('templateList').innerHTML = templateListHtml(false);
    if ($('planTemplateList')) $('planTemplateList').innerHTML = templateListHtml(true);
  }

  function templateMessage(text, err) {
    say('templateMsg', text, err);
    say('planTemplateMsg', text, err);
  }

  function upsertTemplate(name, sessions, sourceName, duplicate) {
    var cleanName = String(name || '').trim().slice(0, 80);
    if (!cleanName) { templateMessage(t('templateNameRequired'), true); return null; }
    if (!sessions.length) { templateMessage(t('templateNoExercises'), true); return null; }
    var idx = -1;
    for (var i = 0; i < templates.length; i++) {
      if (templates[i].name.toLocaleLowerCase() === cleanName.toLocaleLowerCase()) { idx = i; break; }
    }
    var tpl = {
      id: idx >= 0 ? templates[idx].id : ('tpl-' + Date.now().toString(36) + '-' + Math.random().toString(36).slice(2, 7)),
      name: cleanName,
      source: String(sourceName || '').slice(0, 80),
      split: routineConfig.split,
      goal: routineConfig.goal,
      createdAt: idx >= 0 ? templates[idx].createdAt : new Date().toISOString(),
      sessions: sessions
    };
    if (idx >= 0) templates[idx] = tpl; else templates.push(tpl);
    persistTemplates();
    templateMessage(t(duplicate ? 'templateDuplicated' : 'templateSaved').replace('{name}', cleanName));
    render();
    return tpl;
  }

  function saveTemplateFromSource(duplicate) {
    var sel = $('templateSource');
    var value = sel ? sel.value : 'current';
    var opt = getTemplateSourceCatalog().filter(function (o) { return o.value === value; })[0];
    var sourceName = (opt && opt.name) || t('templateCurrent');
    var sessions = sessionsFromSource(value);
    var typed = $('templateName') ? $('templateName').value.trim() : '';
    var base = typed || sourceName + (duplicate ? (' ' + t('templateCopySuffix')) : '');
    return upsertTemplate(base, sessions, sourceName, !!duplicate);
  }

  function duplicateTemplate(id) {
    var tpl = findTemplate(id);
    if (!tpl) return;
    var base = t('templateCopy').replace('{name}', tpl.name);
    var name = base, n = 2;
    while (templates.some(function (t) { return t.name.toLocaleLowerCase() === name.toLocaleLowerCase(); })) {
      name = base + ' ' + (n++);
    }
    upsertTemplate(name, normalizeTemplateSessions(tpl.sessions), tpl.name, true);
  }

  function renameTemplate(id) {
    var tpl = findTemplate(id);
    if (!tpl) return;
    showActionModal({
      title: t('templateRename'),
      message: t('templateNamePrompt'),
      input: true,
      inputValue: tpl.name,
      inputLabel: t('templateName'),
      confirmLabel: t('templateRename'),
      opener: document.activeElement,
      fallbackOpener: $('templateName'),
      onConfirm: function (typed) {
        if (typed == null) return;
        var name = String(typed).trim().slice(0, 80);
        if (!name) { templateMessage(t('templateNameRequired'), true); return; }
        var idx = templates.indexOf(tpl);
        if (idx < 0) return;
        templates[idx] = Object.assign({}, tpl, { name: name });
        persistTemplates();
        templateMessage(t('templateRenamed').replace('{name}', name));
        render();
      }
    });
  }

  function deleteTemplateById(id) {
    var tpl = findTemplate(id);
    if (!tpl) return;
    showActionModal({
      title: t('btnDeletePlanTemplate'),
      message: t('templateDeleteConfirm').replace('{name}', tpl.name),
      confirmLabel: t('btnDelete'),
      destructive: true,
      opener: document.activeElement,
      fallbackOpener: $('templateName'),
      onConfirm: function (ok) {
        if (!ok) return;
        templates = templates.filter(function (t) { return t.id !== id; });
        persistTemplates();
        [weeklyPlan.weekdays, weeklyPlan.dates].forEach(function (scope) {
          Object.keys(scope).forEach(function (k) {
            var e = scope[k];
            if (e && (e.templateId === id || e.weights === 'template:' + id)) {
              if (e.cardio && e.cardio !== 'auto') {
                e.weights = 'auto';
                e.name = '';
                delete e.templateId;
                e.mode = e.cardio === 'none' ? 'routine' : 'combo';
              } else {
                delete scope[k];
              }
            }
          });
        });
        if (Storage.savePlan) Storage.savePlan(weeklyPlan); else save(LS_PLAN, weeklyPlan);
        if (routineConfig.activeTemplateId === id) {
          delete routineConfig.activeTemplateId;
          delete routineConfig.name;
          saveConfig();
        }
        templateMessage(t('templateDeleted').replace('{name}', tpl.name));
        render();
      }
    });
  }

  function applyTemplateToCurrent(id) {
    var tpl = findTemplate(id);
    if (!tpl) return;
    var oldSplit = routineConfig.split;
    if (SPLIT_DAYS[tpl.split]) routineConfig.split = tpl.split;
    if (GOALS[tpl.goal]) routineConfig.goal = tpl.goal;
    routineConfig.name = tpl.name;
    routineConfig.activeTemplateId = tpl.id;
    saveConfig();
    if (syncPlanForSplit(oldSplit, routineConfig.split)) persistWeeklyPlan();
    templateMessage(t('templateApplied').replace('{name}', tpl.name));
    render();
    showTab('pesas');
  }

  function applyTemplateToDay(id) {
    var tpl = findTemplate(id);
    if (!tpl) return;
    var sel = $('templateDaySelect');
    var dk = sel ? parseInt(sel.value, 10) : dow(today());
    if (!isFinite(dk) || dk < 0 || dk > 6) dk = dow(today());
    var existingDay = weeklyPlan.weekdays[String(dk)];
    var keepCardio = (existingDay && typeof existingDay.cardio === 'string' && existingDay.cardio) ? existingDay.cardio : 'auto';
    weeklyPlan.weekdays[String(dk)] = {
      v: 2,
      mode: keepCardio === 'none' ? 'routine' : 'combo',
      name: tpl.name || t('templateUntitled'),
      weights: 'template:' + tpl.id,
      cardio: keepCardio,
      templateId: tpl.id
    };
    clearPlanDateOverridesForWeekday(dk);
    persistWeeklyPlan();
    var dayNames = t('dayNames') || [];
    var dayLabel = dayNames[dk] || '';
    templateMessage(t('templateAppliedDay').replace('{name}', tpl.name).replace('{day}', dayLabel));
    render();
  }

  function applyTemplateToWeek(id) {
    var tpl = findTemplate(id);
    if (!tpl) return;
    var used = {};
    tpl.sessions.forEach(function (s) {
      if (s.dayKey == null || s.dayKey < 0 || s.dayKey > 6) return;
      used[s.dayKey] = true;
      var exDay = weeklyPlan.weekdays[s.dayKey];
      var kc = (exDay && typeof exDay.cardio === 'string' && exDay.cardio) ? exDay.cardio : 'auto';
      weeklyPlan.weekdays[s.dayKey] = {
        v: 2, mode: kc === 'none' ? 'routine' : 'combo', name: tpl.name, weights: 'template:' + tpl.id, cardio: kc, templateId: tpl.id
      };
    });
    if (!Object.keys(used).length) {
      [0, 1, 2, 3, 4].forEach(function (wd) {
        var exDay = weeklyPlan.weekdays[wd];
        var kc = (exDay && typeof exDay.cardio === 'string' && exDay.cardio) ? exDay.cardio : 'auto';
        weeklyPlan.weekdays[wd] = {
          v: 2, mode: kc === 'none' ? 'routine' : 'combo', name: tpl.name, weights: 'template:' + tpl.id, cardio: kc, templateId: tpl.id
        };
      });
    }
    // El plan semanal reemplaza la semana completa: los overrides por fecha
    // anteriores dejan de tener sentido y se limpian.
    weeklyPlan.dates = {};
    persistWeeklyPlan();
    templateMessage(t('templateAppliedWeek').replace('{name}', tpl.name));
    render();
  }

  function handleTemplateAction(e) {
    var btn = e.target && e.target.closest ? e.target.closest('[data-tpl-action]') : null;
    if (!btn) return;
    var item = btn.closest('[data-template-id]');
    var id = item ? item.getAttribute('data-template-id') : '';
    if (!id) return;
    e.preventDefault();
    var action = btn.getAttribute('data-tpl-action');
    if (action === 'apply') applyTemplateToCurrent(id);
    else if (action === 'apply-week') applyTemplateToWeek(id);
    else if (action === 'apply-day') applyTemplateToDay(id);
    else if (action === 'duplicate') duplicateTemplate(id);
    else if (action === 'rename') renameTemplate(id);
    else if (action === 'delete') deleteTemplateById(id);
  }

  if ($('templateList')) $('templateList').addEventListener('click', handleTemplateAction);
  if ($('planTemplateList')) $('planTemplateList').addEventListener('click', handleTemplateAction);
  if ($('btnSaveTemplate')) $('btnSaveTemplate').addEventListener('click', function () { saveTemplateFromSource(false); });
  if ($('btnDuplicateTemplate')) $('btnDuplicateTemplate').addEventListener('click', function () { saveTemplateFromSource(true); });
  if ($('btnApplyPlanTemplateDay')) {
    $('btnApplyPlanTemplateDay').addEventListener('click', function () {
      var sel = $('planTemplateSelect');
      if (sel && sel.value) applyTemplateToDay(sel.value);
      else templateMessage(t('templatesEmpty'), true);
    });
  }
  if ($('btnApplyPlanTemplate')) {
    $('btnApplyPlanTemplate').addEventListener('click', function () {
      var sel = $('planTemplateSelect');
      if (sel && sel.value) applyTemplateToWeek(sel.value);
      else templateMessage(t('templatesEmpty'), true);
    });
  }
  if ($('btnDeletePlanTemplate')) {
    $('btnDeletePlanTemplate').addEventListener('click', function () {
      var sel = $('planTemplateSelect');
      if (sel && sel.value) deleteTemplateById(sel.value);
      else templateMessage(t('templatesEmpty'), true);
    });
  }

  /* ---------- modo demo: actividades alternativas, pesas y plantilla ---------- */
  function demoDay(date, data) {
    var rec = Storage.makeDayRecord ? Storage.makeDayRecord(date, data) : Object.assign({}, data, { date: date });
    days[rec.date] = rec;
  }

  function demoLift(date, key, kg, series, reps, n) {
    var data = {
      date: date,
      ts: Date.now() + n,
      ejercicio: EX_NAME_MAP[key] ? getExerciseName(key, 'es') : key,
      exerciseKey: key,
      tipo: EX_NAME_MAP[key] ? EX_NAME_MAP[key].tipo : 'barra',
      series: series, reps: reps, kg: kg
    };
    var rec = Storage.makeLiftRecord ? Storage.makeLiftRecord(date, data) : Object.assign({}, data, { date: date });
    lifts['demo-' + key + '-' + n] = rec;
  }

  function loadDemoData() {
    var tFn = window.PulseFit && window.PulseFit.t ? window.PulseFit.t : t;
    showActionModal({
      title: tFn('hBackup'),
      message: tFn('demoConfirm') || tFn('resetDataConfirm'),
      confirmLabel: tFn('btnLoadDemo'),
      opener: document.activeElement,
      fallbackOpener: $('btnLoadDemo') || $('btnDemoMode'),
      onConfirm: function (ok) {
        if (!ok) return;
        if (Storage.resetAllData) Storage.resetAllData();
        else {
          Object.keys(Storage.KEYS || {}).forEach(function (k) {
            try { localStorage.removeItem(Storage.KEYS[k]); } catch (e) {}
          });
        }

        var base = today();
    days = {};
    lifts = {};
    var demoActivities = [
      { offset: -6, activity: 'swimming', minutes: 45, kcal: 360, km: 1.4, distance: '1.4 km', intensity: 'moderada' },
      { offset: -5, activity: 'outdoor_walk', minutes: 32, kcal: 410, km: 5.2, distance: '5.2 km', intensity: 'alta' },
      { offset: -3, activity: 'outdoor_bike', minutes: 60, kcal: 420, km: 18, distance: '18 km', intensity: 'moderada' },
      { offset: -2, activity: 'yoga', minutes: 30, kcal: 110, km: 0, distance: '6 series', intensity: 'suave' },
      { offset: -1, activity: 'custom', custom: 'Senderismo', minutes: 90, kcal: 540, km: 6, distance: '6 km', intensity: 'moderada' },
      { offset: 0, activity: 'team_sports', minutes: 60, kcal: 480, km: 0, distance: '2 partidos', intensity: 'alta' }
    ];
    demoActivities.forEach(function (a, i) {
      var date = iso(addDays(base, a.offset));
      var values = { activityDistance: a.distance, activityName: a.custom || '' };
      var detailText = getActivityName(a.activity, values) + (a.distance ? ': ' + a.distance : '');
      demoDay(date, {
        exercised: true,
        activity: a.activity,
        intensity: a.intensity,
        km: a.km,
        kcal: a.kcal,
        steps: a.activity === 'outdoor_walk' ? 6200 : 0,
        minutes: a.minutes,
        distance: a.distance,
        customName: values.activityName,
        kcalAuto: false,
        detailFields: { activity: a.activity, values: values },
        entreno: detailText,
        notes: t('demoActivityNote')
      });
    });

    [[-7, 60], [-4, 65], [-2, 70], [0, 75]].forEach(function (pair, i) {
      demoLift(iso(addDays(base, pair[0])), 'bench_press', pair[1], 4, 8, i);
    });
    [[-7, 80], [-3, 85], [0, 90]].forEach(function (pair, i) {
      demoLift(iso(addDays(base, pair[0])), 'barbell_squat', pair[1], 3, 6, 10 + i);
    });

    var demoTemplate = Storage.normalizeTemplate ? Storage.normalizeTemplate({
      id: 'tpl-demo-' + Date.now().toString(36),
      name: t('demoTemplateName'),
      source: t('templateCurrent'),
      split: routineConfig.split,
      goal: routineConfig.goal,
      sessions: [
        {
          dayKey: 0,
          name: t('demoSessionA'),
          exercises: [
            { key: 'bench_press', name: getExerciseName('bench_press', 'es'), sets: 4, reps: 8, setsReps: '4×8' },
            { key: 'lat_pulldown', name: getExerciseName('lat_pulldown', 'es'), sets: 3, reps: 10, setsReps: '3×10' }
          ]
        },
        {
          dayKey: 2,
          name: t('demoSessionB'),
          exercises: [
            { key: 'barbell_squat', name: getExerciseName('barbell_squat', 'es'), sets: 3, reps: 6, setsReps: '3×6' },
            { key: 'military_press', name: getExerciseName('military_press', 'es'), sets: 3, reps: 8, setsReps: '3×8' }
          ]
        }
      ]
    }) : null;
    templates = demoTemplate ? [demoTemplate] : [];

    var measureDates = [-14, -1].map(function (offset) { return iso(addDays(base, offset)); });
    measures = {};
    measureDates.forEach(function (date, i) {
      var rec = Storage.makeDayRecord ? Storage.makeDayRecord(date, { date: date, weight: 72 - i, unit: 'kg', ts: Date.now() + i }) :
        { date: date, weight: 72 - i, unit: 'kg', ts: Date.now() + i };
      measures['demo-measure-' + i] = rec;
    });

    weeklyPlan = defaultPlan();
    if (demoTemplate) {
      weeklyPlan.weekdays['0'] = { v: 2, mode: 'routine', name: demoTemplate.name, weights: 'template:' + demoTemplate.id, cardio: 'auto', templateId: demoTemplate.id };
      weeklyPlan.weekdays['2'] = { v: 2, mode: 'routine', name: demoTemplate.name, weights: 'template:' + demoTemplate.id, cardio: 'auto', templateId: demoTemplate.id };
      routineConfig.name = demoTemplate.name;
      routineConfig.activeTemplateId = demoTemplate.id;
    }

    window.PulseFit.setDays(days);
    window.PulseFit.setLifts(lifts);
    window.PulseFit.setMeasures(measures);
    window.PulseFit.setMeasureUnit('kg');
    window.PulseFit.setPlan(weeklyPlan);
    window.PulseFit.setTemplates(templates);
    if (Storage.saveDays) Storage.saveDays(days); else save(LS_DAYS, days);
    if (Storage.saveLifts) Storage.saveLifts(lifts); else save(LS_LIFTS, lifts);
    if (Storage.saveMeasures) Storage.saveMeasures(measures); else save(LS_MEASURES, measures);
    if (Storage.saveConfig) Storage.saveConfig(routineConfig); else save(LS_CONFIG, routineConfig);
    if (Storage.savePlan) Storage.savePlan(weeklyPlan); else save(LS_PLAN, weeklyPlan);
    render();
    say('backupMsg', t('demoLoaded'));
      }
    });
  }

  if ($('btnDemoMode')) $('btnDemoMode').addEventListener('click', loadDemoData);

  // Las vistas del plan dependen de las dos pestañas: al cambiar pesas o
  // cardio hay que actualizarlas todas para que no queden desincronizadas.
  function renderPlanViews() {
    renderTodayPlan();
    renderCalendar();
    renderWeekPlanner();
    // La racha depende de los días de descanso del plan, así que las
    // estadísticas también se refrescan al cambiar la planificación.
    renderDays();
    renderTodayRoutine();
    renderLiftExerciseSelect({ keepSelection: true });
    renderSuggestedCardio();
    if (typeof renderTemplates === 'function') renderTemplates();
  }

  function render() {
    updateWorkoutDateUI();
    renderTodayPlan();
    renderCalendar();
    renderWeekPlanner();
    renderComparison();
    renderMeasures();
    renderDays();
    renderMeals();
    renderCardioConfigPanel();
    renderSuggestedCardio();
    renderCardioActivitySelect();
    renderTemplates();
    renderConfigPanel();
    updateLiftWeightHint();
    renderTodayRoutine();
    renderRoutine();
    renderLiftExerciseSelect({ keepSelection: true });
    renderLifts();
    renderGymTotals();
    renderTotalHistory();
    if (window.PulseFitCharts && window.PulseFitCharts.refresh) {
      window.PulseFitCharts.refresh();
    } else if (window.PulseFitCharts && window.PulseFitCharts.render) {
      window.PulseFitCharts.render();
    } else if (typeof renderProgressionChart === 'function') {
      renderProgressionChart();
    }
  }

  /* ---------- notificaciones ---------- */
  var notifBannerDismissed = false;

  function notificationsSupported() {
    return typeof window !== 'undefined' && 'Notification' in window;
  }

  function updateNotifBanner() {
    var banner = $('notifBanner');
    if (!banner) return;
    var show = notificationsSupported() &&
      Notification.permission === 'default' &&
      !notifBannerDismissed;
    banner.hidden = !show;
  }

  function markNotifAsked() {
    try { localStorage.setItem(LS_NOTIF_ASKED, '1'); } catch (e) {}
  }

  function notifAsked() {
    try { return localStorage.getItem(LS_NOTIF_ASKED) === '1'; } catch (e) { return false; }
  }

  // Pide permiso dentro de un gesto del usuario (necesario en móviles).
  function requestNotifPermission() {
    if (!notificationsSupported()) return Promise.resolve('unsupported');
    markNotifAsked();
    return new Promise(function (resolve) {
      var result;
      try {
        // Safari antiguo usa callback; los navegadores modernos devuelven una promesa.
        result = Notification.requestPermission(function (perm) {
          updateNotifBanner();
          resolve(perm);
        });
      } catch (e) {
        updateNotifBanner();
        resolve('denied');
        return;
      }
      if (result && typeof result.then === 'function') {
        result.then(function (perm) {
          updateNotifBanner();
          resolve(perm);
        }).catch(function () {
          updateNotifBanner();
          resolve('denied');
        });
      }
    });
  }

  // Solicitud temprana al abrir la PWA: un solo intento automático por dispositivo.
  // Si el navegador exige un gesto, el banner superior queda visible para hacerlo con un toque.
  function initNotifications() {
    updateNotifBanner();
    if (!notificationsSupported()) return;
    if (Notification.permission !== 'default') return;
    if (notifAsked()) return;
    markNotifAsked();
    try {
      var p = Notification.requestPermission();
      if (p && typeof p.then === 'function') {
        p.then(function () { updateNotifBanner(); }).catch(function () {});
      }
    } catch (e) {}
  }

  function showRestNotification() {
    if (!notificationsSupported() || Notification.permission !== 'granted') return;
    var title = 'PulseFit';
    var options = {
      body: t('timerDone') || '¡Descanso terminado!',
      icon: './icons/icon-192.png',
      badge: './icons/icon-192.png',
      silent: false,
      requireInteraction: true,
      vibrate: [400, 150, 400, 150, 600],
      // Tag único: el sistema nunca la toma como actualización de una notificación previa.
      tag: 'pulsefit-rest-' + Date.now(),
      renotify: true
    };
    var done = false;

    function fallback() {
      if (done) return;
      done = true;
      try { new Notification(title, options); } catch (e) {}
    }

    if ('serviceWorker' in navigator && navigator.serviceWorker.ready) {
      var guard = setTimeout(fallback, 1500);
      navigator.serviceWorker.ready.then(function (reg) {
        if (done) return;
        if (!reg || !reg.showNotification) {
          clearTimeout(guard);
          fallback();
          return;
        }
        reg.showNotification(title, options).then(function () {
          clearTimeout(guard);
          done = true;
        }).catch(function () {
          clearTimeout(guard);
          fallback();
        });
      }).catch(function () {
        clearTimeout(guard);
        fallback();
      });
    } else {
      fallback();
    }
  }

  if ($('btnEnableNotifications')) {
    $('btnEnableNotifications').addEventListener('click', function () {
      requestNotifPermission().then(function () { updateNotifBanner(); });
    });
  }

  if ($('btnNotifDismiss')) {
    $('btnNotifDismiss').addEventListener('click', function () {
      notifBannerDismissed = true;
      updateNotifBanner();
    });
  }

  /* ---------- temporizador de descanso ---------- */
  var timerPreset = 60;
  var timerLeft = 60;
  var timerRunning = false;
  var timerInterval = null;
  var timerEndTime = 0;
  var timerRinging = false;
  var timerFlashTimeout = null;

  // Instancia global de AudioContext. En móviles (sobre todo iOS) el audio
  // debe crearse y desbloquearse dentro de un gesto del usuario.
  var audioCtx = null;
  var AudioContextClass = window.AudioContext || window.webkitAudioContext;

  function getAudioContext() {
    try {
      if (!audioCtx && AudioContextClass) audioCtx = new AudioContextClass();
    } catch (e) {
      audioCtx = null;
    }
    return audioCtx;
  }

  // Debe llamarse dentro del evento click que inicia el temporizador.
  // Reproduce un oscilador silencioso de 0.01s para desbloquear el audio.
  function unlockAudio() {
    var ctx = getAudioContext();
    if (!ctx) return;
    try {
      if (ctx.state === 'suspended' && ctx.resume) {
        ctx.resume().catch(function () {});
      }
      var now = ctx.currentTime;
      var osc = ctx.createOscillator();
      var gain = ctx.createGain();
      gain.gain.setValueAtTime(0.0001, now);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(now);
      osc.stop(now + 0.01);
    } catch (e) {}
  }

  // Secuencia clara de 3 pitidos cortos: 880Hz, 880Hz y 1174Hz.
  function playTimerBeep() {
    var ctx = getAudioContext();
    if (!ctx) return;
    try {
      if (ctx.state === 'suspended' && ctx.resume) {
        ctx.resume().catch(function () {});
      }
      var now = ctx.currentTime;
      var notes = [
        { f: 880, start: 0, dur: 0.15 },
        { f: 880, start: 0.25, dur: 0.15 },
        { f: 1174, start: 0.50, dur: 0.30 }
      ];
      notes.forEach(function (n) {
        var osc = ctx.createOscillator();
        var gain = ctx.createGain();
        osc.type = 'sine';
        osc.frequency.setValueAtTime(n.f, now + n.start);
        gain.gain.setValueAtTime(0.0001, now + n.start);
        gain.gain.exponentialRampToValueAtTime(0.6, now + n.start + 0.02);
        gain.gain.exponentialRampToValueAtTime(0.0001, now + n.start + n.dur);
        osc.connect(gain);
        gain.connect(ctx.destination);
        osc.start(now + n.start);
        osc.stop(now + n.start + n.dur + 0.02);
      });
    } catch (e) {}
  }

  function triggerTimerVibration() {
    if (typeof navigator !== 'undefined' && navigator.vibrate) {
      try {
        navigator.vibrate([400, 150, 400, 150, 600]);
      } catch (e) {}
    }
  }

  // Respaldo visual para iOS, donde Safari no soporta navigator.vibrate.
  function flashTimerContainer() {
    var restEl = $('restTimer');
    if (!restEl) return;
    restEl.classList.remove('timer-flash');
    void restEl.offsetWidth; // reinicia la animación si ya estaba activa
    restEl.classList.add('timer-flash');
    if (timerFlashTimeout) clearTimeout(timerFlashTimeout);
    timerFlashTimeout = setTimeout(function () {
      restEl.classList.remove('timer-flash');
      timerFlashTimeout = null;
    }, 3000);
  }

  function formatTimeDigits(sec) {
    var m = Math.floor(sec / 60);
    var s = sec % 60;
    return (m < 10 ? '0' + m : '' + m) + ':' + (s < 10 ? '0' + s : '' + s);
  }

  function updateTimerLabels() {
    var playBtn = $('timerPlayBtn');
    if (playBtn) {
      if (timerRunning) {
        playBtn.textContent = t('timerPause');
      } else if (timerLeft > 0 && timerLeft < timerPreset) {
        playBtn.textContent = t('timerResume');
      } else {
        playBtn.textContent = t('timerStart');
      }
    }
    var st = $('timerStatus');
    if (st && timerRinging) {
      st.textContent = t('timerDone');
    }
  }

  function updateTimerUI() {
    var timeStr = formatTimeDigits(timerLeft);
    if ($('timerDigits')) $('timerDigits').textContent = timeStr;
    if ($('timerPillTime')) $('timerPillTime').textContent = timeStr;

    document.querySelectorAll('.timer-preset-btn').forEach(function (b) {
      var sec = parseInt(b.getAttribute('data-sec'), 10);
      b.classList.toggle('active', sec === timerPreset);
    });

    updateTimerLabels();

    var restEl = $('restTimer');
    var st = $('timerStatus');
    if (restEl) {
      restEl.classList.toggle('ringing', timerRinging);
    }
    if (st) {
      st.hidden = !timerRinging;
      if (timerRinging) st.textContent = t('timerDone');
    }
  }

  function clearTimerRinging() {
    if (timerRinging) {
      timerRinging = false;
      var restEl = $('restTimer');
      if (restEl) {
        restEl.classList.remove('ringing');
        restEl.classList.remove('timer-flash');
      }
      if (timerFlashTimeout) { clearTimeout(timerFlashTimeout); timerFlashTimeout = null; }
      var st = $('timerStatus');
      if (st) st.hidden = true;
    }
  }

  function timerTick() {
    if (!timerRunning) return;
    // Precisión por marca de tiempo real: no depende de que el intervalo se ejecute a tiempo.
    var endTime = timerEndTime;
    var remaining = Math.max(0, Math.ceil((endTime - Date.now()) / 1000));
    if (remaining !== timerLeft) {
      timerLeft = remaining;
      updateTimerUI();
    }
    if (remaining <= 0) {
      if (timerRunning) finishTimer();
    }
  }

  function finishTimer() {
    if (!timerRunning) return;
    timerRunning = false;
    timerLeft = 0;
    if (timerInterval) { clearInterval(timerInterval); timerInterval = null; }
    timerRinging = true;
    updateTimerUI();
    playTimerBeep();
    triggerTimerVibration();
    flashTimerContainer();
    showRestNotification();
  }

  function startTimerWith(sec) {
    unlockAudio();
    // Aprovecha el gesto del usuario para pedir permiso si aún no se decidió.
    if (notificationsSupported() && Notification.permission === 'default') {
      requestNotifPermission();
    }
    clearTimerRinging();
    timerPreset = sec;
    timerLeft = sec;
    var endTime = Date.now() + sec * 1000;
    timerEndTime = endTime;
    timerRunning = true;
    if (timerInterval) clearInterval(timerInterval);
    timerInterval = setInterval(timerTick, 200);
    updateTimerUI();
  }

  function togglePlayPause() {
    unlockAudio();
    if (notificationsSupported() && Notification.permission === 'default') {
      requestNotifPermission();
    }
    clearTimerRinging();
    if (timerRunning) {
      // Pausar
      var now = Date.now();
      timerLeft = Math.max(0, Math.ceil((timerEndTime - now) / 1000));
      timerRunning = false;
      if (timerInterval) { clearInterval(timerInterval); timerInterval = null; }
      updateTimerUI();
    } else {
      // Reanudar o Iniciar
      if (timerLeft <= 0) {
        timerLeft = timerPreset || 60;
      }
      timerEndTime = Date.now() + timerLeft * 1000;
      timerRunning = true;
      if (timerInterval) clearInterval(timerInterval);
      timerInterval = setInterval(timerTick, 200);
      updateTimerUI();
    }
  }

  function resetTimer() {
    unlockAudio();
    clearTimerRinging();
    timerRunning = false;
    if (timerInterval) { clearInterval(timerInterval); timerInterval = null; }
    timerLeft = timerPreset || 60;
    updateTimerUI();
  }

  function toggleTimerMinimize(minimized) {
    var pill = $('timerPill'), card = $('timerCard');
    if (!pill || !card) return;
    if (minimized) {
      card.hidden = true;
      pill.hidden = false;
    } else {
      card.hidden = false;
      pill.hidden = true;
    }
  }

  // Event Listeners del temporizador
  document.querySelectorAll('.timer-preset-btn').forEach(function (b) {
    b.addEventListener('click', function () {
      var sec = parseInt(this.getAttribute('data-sec'), 10);
      if (sec) startTimerWith(sec);
    });
  });

  if ($('timerPlayBtn')) $('timerPlayBtn').addEventListener('click', togglePlayPause);
  if ($('timerResetBtn')) $('timerResetBtn').addEventListener('click', resetTimer);
  if ($('timerToggleBtn')) $('timerToggleBtn').addEventListener('click', function () { toggleTimerMinimize(true); });
  if ($('timerPill')) $('timerPill').addEventListener('click', function () {
    clearTimerRinging();
    toggleTimerMinimize(false);
  });

  // Al volver a la app (o al mostrarla) recalcula con Date.now() y dispara
  // la alarma si el tiempo ya se cumplió mientras estaba minimizada o en segundo plano.
  function syncTimerOnResume() {
    updateNotifBanner();
    if (timerRunning) timerTick();
  }

  document.addEventListener('visibilitychange', syncTimerOnResume);
  window.addEventListener('pageshow', syncTimerOnResume);
  window.addEventListener('focus', syncTimerOnResume);

  /* ---------- pestañas ---------- */
  var TABS = ['cardio', 'pesas', 'comidas', 'plan', 'total'];
  function showTab(name) {
    if (name === 'caminata') name = 'cardio';
    if (TABS.indexOf(name) < 0) name = 'cardio';
    TABS.forEach(function (tName) {
      var on = tName === name, b = $('tab-' + tName);
      if (b) {
        b.setAttribute('aria-selected', on ? 'true' : 'false');
        b.tabIndex = on ? 0 : -1;
      }
      var p = $('panel-' + tName);
      if (p) {
        p.hidden = !on;
      }
    });
    if (name === 'comidas') renderMeals();
    if (name === 'total') {
      renderTotalDaySummary();
      if (window.PulseFitCharts && window.PulseFitCharts.refresh) {
        window.PulseFitCharts.refresh();
      } else if (window.PulseFitCharts && window.PulseFitCharts.render) {
        window.PulseFitCharts.render();
      } else if (typeof renderProgressionChart === 'function') {
        renderProgressionChart();
      }
    }
  }
  TABS.forEach(function (tName, i) {
    var b = $('tab-' + tName);
    if (!b) return;
    b.addEventListener('click', function () { showTab(tName); try { location.hash = tName; } catch (e) {} });
    b.addEventListener('keydown', function (e) {
      var j = e.key === 'ArrowRight' ? (i + 1) % TABS.length : e.key === 'ArrowLeft' ? (i + TABS.length - 1) % TABS.length : -1;
      if (j < 0) return;
      e.preventDefault(); showTab(TABS[j]); $('tab-' + TABS[j]).focus();
      try { location.hash = TABS[j]; } catch (err) {}
    });
  });
  window.addEventListener('hashchange', function () { showTab(location.hash.replace('#', '')); });

  /* ---------- arranque ----------
     IndexedDB es la fuente de verdad: se espera a la migración inicial (solo
     si la base estaba vacía) antes de leer el estado. */
  function startApp() {
  if (Storage.loadDays) {
    days = Storage.loadDays();
  } else {
    days = load(LS_DAYS);
  }
  if (Storage.loadLifts) {
    lifts = Storage.loadLifts();
  } else {
    lifts = load(LS_LIFTS);
  }
  loadConfig();
  loadCardioConfig();
  var rawStoredInitPlan = load(LS_PLAN);
  var rawInitPlan = Storage.loadPlan ? Storage.loadPlan() : rawStoredInitPlan;
  var initPlanMigrated = hasLegacyPlanEntries(rawStoredInitPlan) || stripLegacySplitHeaders(rawInitPlan);
  weeklyPlan = normalizePlan(rawInitPlan);
  if (migrateLegacyPlanEntries(weeklyPlan)) initPlanMigrated = true;
  if (initPlanMigrated) persistWeeklyPlan();
  measures = (Storage.loadMeasures ? Storage.loadMeasures() : load(LS_MEASURES)) || {};
  templates = (Storage.loadTemplates ? Storage.loadTemplates() : load(LS_TEMPLATES)) || [];
  if (!Array.isArray(templates)) templates = [];
  measureUnit = loadMeasureUnit();
  var storedTemplates = load(LS_TEMPLATES);
  templates = Storage.loadTemplates ? Storage.loadTemplates() :
    (Array.isArray(storedTemplates) ? storedTemplates : ((storedTemplates && storedTemplates.templates) || []));
  window.PulseFit.templates = templates;
  /* Migracion asincrona a IndexedDB: se refleja solo si el estado cambio. */
  if (Storage.whenReady) Storage.whenReady().then(function () {
    var pf = window.PulseFit, changed = false;
    var d = Storage.loadDays ? Storage.loadDays() : load(LS_DAYS);
    var l = Storage.loadLifts ? Storage.loadLifts() : load(LS_LIFTS);
    var rawStoredIdbPlan = load(LS_PLAN);
    var rawIdbPlan = Storage.loadPlan ? Storage.loadPlan() : rawStoredIdbPlan;
    var idbPlanMigrated = hasLegacyPlanEntries(rawStoredIdbPlan) || stripLegacySplitHeaders(rawIdbPlan);
    var plan = normalizePlan(rawIdbPlan);
    if (migrateLegacyPlanEntries(plan)) idbPlanMigrated = true;
    var m = (Storage.loadMeasures ? Storage.loadMeasures() : load(LS_MEASURES)) || {};
    var tpl = (Storage.loadTemplates ? Storage.loadTemplates() : load(LS_TEMPLATES)) || [];
    var rc = Object.assign({}, routineConfig), cc = Object.assign({}, cardioConfig);
    if (Storage.loadConfig) Storage.loadConfig(rc, GOALS, SPLIT_DAYS);
    else rc = load(LS_CONFIG);
    if (Storage.loadCardioConfig) Storage.loadCardioConfig(cc, CARDIO_GOALS);
    else cc = load(LS_CARDIO_CONFIG);
    var unit = 'kg', lang = curLang;
    try { unit = localStorage.getItem(LS_MEASURE_UNIT) === 'lb' ? 'lb' : 'kg'; } catch (e) {}
    try { lang = localStorage.getItem(LS_LANG) || curLang; } catch (e) {}

    if (JSON.stringify(d) !== JSON.stringify(days)) { pf.setDays(d); changed = true; }
    if (JSON.stringify(l) !== JSON.stringify(lifts)) { pf.setLifts(l); changed = true; }
    if (idbPlanMigrated || JSON.stringify(plan) !== JSON.stringify(weeklyPlan)) {
      pf.setPlan(plan);
      if (idbPlanMigrated) persistWeeklyPlan();
      changed = true;
    }
    if (JSON.stringify(m) !== JSON.stringify(measures)) { pf.setMeasures(m); changed = true; }
    if (JSON.stringify(rc) !== JSON.stringify(routineConfig)) { pf.setRoutineConfig(rc); changed = true; }
    if (JSON.stringify(cc) !== JSON.stringify(cardioConfig)) { pf.setCardioConfig(cc); changed = true; }
    if (unit !== measureUnit) { pf.setMeasureUnit(unit); changed = true; }
    if (lang !== curLang && pf.applyLang) { pf.applyLang(lang); changed = true; }
    if (changed && pf.render) pf.render();
    if (Storage.loadTemplatesFromIDB) {
      Storage.loadTemplatesFromIDB().then(function (idbTemplates) {
        if (!idbTemplates || (!idbTemplates.length && templates.length)) return;
        if (JSON.stringify(idbTemplates) !== JSON.stringify(templates)) {
          if (pf.setTemplates) pf.setTemplates(idbTemplates);
          else { templates = idbTemplates; persistTemplates(); }
          if (pf.render) pf.render();
        }
      }).catch(function () {});
    }
  }).catch(function () {});

  // Exponer API y referencias en PulseFit
  window.PulseFit.getState = function () {
    return {
      days: days,
      lifts: lifts,
      curLang: curLang,
      routineConfig: routineConfig,
      cardioConfig: cardioConfig,
      weeklyPlan: weeklyPlan,
      measures: measures,
      measureUnit: measureUnit,
      templates: templates,
      routineTemplates: templates
    };
  };
  window.PulseFit.getDays = function () { return days; };
  window.PulseFit.getLifts = function () { return lifts; };
  window.PulseFit.setDays = function (d) { days = d; window.PulseFit.days = d; };
  window.PulseFit.setLifts = function (l) { lifts = l; window.PulseFit.lifts = l; };
  window.PulseFit.getWorkoutDate = currentDate;
  window.PulseFit.setWorkoutDate = function (d) { setWorkoutDate(d, { scroll: false }); };
  window.PulseFit.getEditing = function () { return editing; };
  window.PulseFit.editDayRecord = editDayRecord;
  window.PulseFit.editLiftRecord = editLiftRecord;
  window.PulseFit.cancelEdit = cancelEdit;
  window.PulseFit.setRoutineConfig = function (c) {
    c = c || {};
    var oldSplit = routineConfig.split;
    var oldGoal = routineConfig.goal;
    if (c.goal && GOALS[c.goal]) routineConfig.goal = c.goal;
    if (c.split && SPLIT_DAYS[c.split]) routineConfig.split = c.split;
    if (routineConfig.split !== oldSplit && !c.activeTemplateId) {
      delete routineConfig.activeTemplateId;
      delete routineConfig.name;
    }
    if (Array.isArray(c.equipment) && c.equipment.length) routineConfig.equipment = c.equipment;
    saveConfig();
    var planChanged = routineConfig.split !== oldSplit
      ? syncPlanForSplit(oldSplit, routineConfig.split)
      : syncPlanForRoutineGoal(oldGoal, routineConfig.goal);
    if (planChanged) persistWeeklyPlan();
    renderConfigPanel();
    renderRoutine();
    renderPlanViews();
  };
  window.PulseFit.setCardioConfig = function (c) {
    c = c || {};
    var oldGoal = cardioConfig.goal;
    if (c.goal && CARDIO_GOALS[c.goal]) cardioConfig.goal = c.goal;
    if (Array.isArray(c.equipment) && c.equipment.length) cardioConfig.equipment = normalizeCardioEquipment(c.equipment);
    ['plan', 'mode', 'enabled'].forEach(function (k) {
      if (typeof c[k] === 'string' || typeof c[k] === 'boolean') cardioConfig[k] = c[k];
      else delete cardioConfig[k];
    });
    if (c.days != null) cardioConfig.days = c.days;
    else delete cardioConfig.days;
    saveCardioConfig();
    if (syncPlanForCardio(oldGoal, cardioConfig.goal)) persistWeeklyPlan();
    renderCardioConfigPanel();
    renderCardioActivitySelect();
    renderPlanViews();
  };
  window.PulseFit.setPlan = function (p) {
    weeklyPlan = normalizePlan(p);
    window.PulseFit.weeklyPlan = weeklyPlan;
  };
  window.PulseFit.setMeasures = function (m) {
    measures = (m && typeof m === 'object') ? m : {};
    window.PulseFit.measures = measures;
  };
  window.PulseFit.setMeasureUnit = function (u) {
    measureUnit = (u === 'lb') ? 'lb' : 'kg';
    window.PulseFit.measureUnit = measureUnit;
  };
  window.PulseFit.getTemplates = function () { return templates; };
  window.PulseFit.setTemplates = function (list) {
    var normalized = Storage.normalizeTemplates ? Storage.normalizeTemplates(list) : (Array.isArray(list) ? list : []);
    templates = normalized.map(function (t) { return Storage.normalizeTemplate ? Storage.normalizeTemplate(t) : t; }).filter(Boolean);
    if (!templates.length && Array.isArray(list)) templates = list.filter(Boolean);
    window.PulseFit.templates = templates;
    window.PulseFit.routineTemplates = templates;
    if (Storage.saveTemplates) Storage.saveTemplates(templates); else save(LS_TEMPLATES, templates);
    if (typeof renderTemplates === 'function') renderTemplates();
  };
  window.PulseFit.templates = templates;
  window.PulseFit.routineTemplates = templates;
  window.PulseFit.showTab = showTab;
  window.PulseFit.toggleTodayPlanCard = toggleTodayPlanCard;
  window.PulseFit.resolvePlanEntry = resolvePlanEntry;
  window.PulseFit.planOptionsHtml = planOptionsHtml;
  window.PulseFit.weightsOptionsHtml = weightsOptionsHtml;
  window.PulseFit.cardioOptionsHtml = cardioOptionsHtml;
  window.PulseFit.applyLang = applyLang;
  window.PulseFit.requestNotifPermission = requestNotifPermission;
  window.PulseFit.render = render;
  window.PulseFit.t = t;
  window.PulseFit.say = say;

  /* Fallo real de guardado: storage.js emite `onStorageError` cuando fallan
     IndexedDB y el almacenamiento alternativo. El aviso es persistente. */
  (function () {
    var TEXT = 'Error al guardar los datos en este dispositivo. Exporta un respaldo JSON por seguridad.';
    function showStorageError(ev) {
      var el = document.getElementById('storageErrorBanner');
      if (!el) {
        el = document.createElement('div');
        el.id = 'storageErrorBanner';
        el.setAttribute('role', 'alert');
        el.style.cssText = 'position:fixed;left:50%;top:8px;transform:translateX(-50%);max-width:min(92vw,680px);z-index:2147483647;background:#8b1e1e;color:#fff;padding:12px 16px;border-radius:10px;box-shadow:0 6px 24px rgba(0,0,0,.35);font:600 14px/1.4 system-ui,sans-serif;text-align:center';
        (document.body || document.documentElement).appendChild(el);
      }
      el.textContent = (ev && ev.detail && ev.detail.message) || TEXT;
    }
    window.addEventListener('onStorageError', showStorageError);
    if (Storage && Storage.lastStorageError && Storage.lastStorageError()) {
      showStorageError({ detail: Storage.lastStorageError() });
    }
  })();

  window.PulseFit.fmtDate = fmtDate;
  window.PulseFit.fmt = fmt;
  window.PulseFit.num = num;
  window.PulseFit.esc = esc;
  window.PulseFit.curLang = curLang;
  window.PulseFit.LOCALE = LOCALE;
  window.PulseFit.SUPPORTED_LANGS = SUPPORTED_LANGS;
  window.PulseFit.EX_NAME_MAP = EX_NAME_MAP;
  window.PulseFit.getExerciseName = getExerciseName;
  window.PulseFit.getExerciseLiftGroups = getExerciseLiftGroups;
  window.PulseFit.getCanonicalExerciseKey = getCanonicalExerciseKey;
  window.PulseFit.days = days;
  window.PulseFit.lifts = lifts;
  window.PulseFit.routineConfig = routineConfig;
  window.PulseFit.cardioConfig = cardioConfig;
  window.PulseFit.weeklyPlan = weeklyPlan;
  window.PulseFit.measures = measures;
  window.PulseFit.measureUnit = measureUnit;

  handlePlanEvents();
  if ($('btnLoadDemo')) $('btnLoadDemo').addEventListener('click', function(){ if(window.PulseFit&&window.PulseFit.loadDemoData) window.PulseFit.loadDemoData(); });
  renderCardioDetailBuilder();
  renderLiftMuscleSelect();
  renderLiftExerciseSelect({ keepSelection: false });
  showTab(location.hash.replace('#', ''));
  clearForm();
  fillMealsForm(currentDate());

  var initLang = detectLang();
  $('langSelect').addEventListener('change', function (e) { applyLang(e.target.value); });
  applyLang(initLang);
  syncTimerToGoal(routineConfig.goal);
  updateTimerUI();

  // Solicitud temprana de notificaciones al abrir la PWA (init / DOMContentLoaded).
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', initNotifications);
  } else {
    initNotifications();
  }

  if ('serviceWorker' in navigator && location.protocol.indexOf('http') === 0) {
    var refreshing = false;
    navigator.serviceWorker.addEventListener('controllerchange', function () {
      if (refreshing) return;
      refreshing = true;
      window.location.reload();
    });
    window.addEventListener('load', function () { navigator.serviceWorker.register('./sw.js', { scope: './' }).catch(function () {}); });
  }
  }
  if (Storage && Storage.whenReady) Storage.whenReady().then(startApp, startApp);
  else startApp();
})();
