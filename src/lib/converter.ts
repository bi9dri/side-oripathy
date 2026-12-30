export type TextType = "ccfolia" | "commandPalette";
export type ConvertType = "normal" | "sarkaz-mercenary" | "seaborn-abyssal";

const isRecord = (value: unknown): value is Record<string, unknown> =>
	typeof value === "object" && value !== null && !Array.isArray(value);

export const judgeCcfoliaOrPalette = (text: string): TextType => {
	try {
		const jsonObj: unknown = JSON.parse(text);
		if (isRecord(jsonObj) && jsonObj.kind === "character" && isRecord(jsonObj.data)) {
			return "ccfolia";
		}
	} catch {}
	return "commandPalette";
};

const convertLine = (line: string, convertType: ConvertType): string => {
	const m = line.match(/(\d+)DM<=(\d+)\s〈(.*?)〉/);
	if (!m) return line;

	const [, level, judge, skill] = m;

	if (
		["＊運動", "スピード", "ストレングス", "アクロバット", "ダイブ", "＊格闘", "＊投擲"].includes(
			skill,
		) ||
		skill.startsWith("武術") ||
		skill.startsWith("★奥義") ||
		skill.startsWith("★射撃")
	) {
		switch (convertType) {
			case "sarkaz-mercenary":
				return `${level}DM<=${judge} 〈${skill}〉`;
			case "seaborn-abyssal":
				return `(${level}+1)DM<=${judge} 〈${skill}〉`;
			default:
				return `${level}DM<=(${judge}-({侵食段階}*4/5R)) 〈${skill}〉`;
		}
	}

	if (skill.startsWith("アーツ")) {
		switch (convertType) {
			case "seaborn-abyssal":
				return `${level}DM<=${judge} 〈${skill}〉`;
			default:
				return `${level}DM<=(${judge}+(({侵食段階}-1)*2/3C)) 〈${skill}〉`;
		}
	}

	switch (convertType) {
		case "seaborn-abyssal":
			return `${level}DM<=${judge} 〈${skill}〉`;
		default:
			return `${level}DM<=(${judge}-(({侵食段階}-1)*2/3R)) 〈${skill}〉`;
	}
};

export const convertCommands = (text: string, convertType: ConvertType): string => {
	const lines = text
		.split("\n")
		.filter((line) => !line.includes("∞共鳴") && !line.includes("〈源石侵食判定〉"))
		.map((line) => convertLine(line, convertType));

	if (convertType === "seaborn-abyssal") {
		lines.unshift("({共鳴}*2)DM<={強度} 〈∞共鳴〉 完全一致");
	}

	lines.unshift("({侵食度}/5F+1)R10[>={生理的耐性}]<={危険度} 〈源石侵食判定〉");

	return lines.join("\n");
};

export const convertCcfolia = (text: string, convertType: ConvertType): string => {
	const jsonObj: unknown = JSON.parse(text);
	const data = isRecord(jsonObj) && isRecord(jsonObj.data) ? jsonObj.data : {};
	const rawParams = Array.isArray(data.params) ? data.params : [];
	const rawStatus = Array.isArray(data.status) ? data.status : [];
	const rawCommands = typeof data.commands === "string" ? data.commands : "";

	const srcParams = new Map<string, string>();
	for (const param of rawParams) {
		if (isRecord(param) && typeof param.label === "string") {
			srcParams.set(param.label, String(param.value ?? ""));
		}
	}

	switch (convertType) {
		case "normal": {
			const body = Number.parseInt(srcParams.get("身体") ?? "", 10);
			const luck = Number.parseInt(srcParams.get("運勢") ?? "", 10);
			srcParams.set(
				"生理的耐性",
				String((Number.isNaN(body) ? 0 : body) + (Number.isNaN(luck) ? 0 : luck)),
			);
			break;
		}
		case "sarkaz-mercenary":
			srcParams.set("生理的耐性", "2");
			break;
		case "seaborn-abyssal":
			srcParams.set("生理的耐性", "12");
			break;
	}

	const params = Array.from(srcParams.entries(), ([label, value]) => ({
		label,
		value,
	}));

	const status = [];
	for (const st of rawStatus) {
		if (isRecord(st) && st.label === "共鳴") {
			if (convertType === "seaborn-abyssal") {
				const rawValue = String(st.value ?? "");
				status.push({
					label: "共鳴",
					value: Number.parseInt(rawValue, 10) >= 3 ? rawValue : "3",
					max: "9",
				});
			}
			continue;
		}
		if (isRecord(st) && (st.label === "侵食度" || st.label === "侵食段階")) {
			continue;
		}
		status.push(st);
	}

	switch (convertType) {
		case "sarkaz-mercenary":
			status.push(
				{
					label: "侵食度",
					value: "21",
					max: "100",
				},
				{
					label: "侵食段階",
					value: "2",
					max: "4",
				},
			);
			break;
		default:
			status.push(
				{
					label: "侵食度",
					value: "0",
					max: "100",
				},
				{
					label: "侵食段階",
					value: "0",
					max: "4",
				},
			);
	}

	return JSON.stringify({
		kind: "character",
		data: {
			...data,
			params,
			status,
			commands: convertCommands(rawCommands, convertType),
		},
	});
};
