export type DocGroupId = 'start' | 'runtime' | 'security' | 'delivery';

export interface DocGroup {
	id: DocGroupId;
	labelEn: string;
	labelEs: string;
}

export type DocBlock =
	| {
			type: 'p';
			en: string;
			es: string;
	  }
	| {
			type: 'callout';
			tone: 'fox' | 'v' | 'ok' | 'warn';
			titleEn: string;
			titleEs: string;
			bodyEn: string;
			bodyEs: string;
			linkHref?: string;
			linkLabelEn?: string;
			linkLabelEs?: string;
			external?: boolean;
	  }
	| {
			type: 'code';
			lang: string;
			filename?: string;
			code: string;
	  }
	| {
			type: 'list';
			items: Array<{
				leadEn?: string;
				leadEs?: string;
				code?: string;
				textEn: string;
				textEs: string;
			}>;
	  }
	| {
			type: 'table';
			captionEn: string;
			captionEs: string;
			headersEn: string[];
			headersEs: string[];
			rows: Array<{
				cells: Array<{
					en: string;
					es?: string;
					code?: boolean;
					href?: string;
					external?: boolean;
					pill?: 'ok' | 'info' | 'warn' | 'fox';
				}>;
			}>;
	  }
	| {
			type: 'cards';
			cols?: 2 | 3;
			items: Array<{
				pillEn?: string;
				pillEs?: string;
				pillTone?: 'ok' | 'info' | 'warn' | 'fox';
				titleEn: string;
				titleEs: string;
				bodyEn: string;
				bodyEs: string;
				slug?: string;
				externalHref?: string;
			}>;
	  }
	| {
			type: 'scorecard';
			eyebrowEn: string;
			eyebrowEs: string;
			titleEn: string;
			titleEs: string;
			summaryEn: string;
			summaryEs: string;
			chipsEn: string[];
			chipsEs: string[];
	  }
	| {
			type: 'banner';
			captionEn?: string;
			captionEs?: string;
	  }
	| {
			type: 'story';
			scene: 'benchmarks' | 'security' | 'mobile' | 'migrate';
			variant?: 'compact' | 'wide';
	  };

export interface DocSection {
	id: string;
	headingEn: string;
	headingEs: string;
	blocks: DocBlock[];
}

export interface DocPageSpec {
	/** Empty string for /docs/, otherwise e.g. 'installation', 'cli', 'security' */
	slug: string;
	groupId: DocGroupId;
	eyebrowEn: string;
	eyebrowEs: string;
	titleEn: string;
	titleEs: string;
	shortTitleEn: string;
	shortTitleEs: string;
	descriptionEn: string;
	descriptionEs: string;
	keywords: string;
	sections: DocSection[];
}
