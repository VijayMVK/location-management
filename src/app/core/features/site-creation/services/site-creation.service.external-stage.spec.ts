import { TestBed } from '@angular/core/testing';
import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { ExternalStageDTO } from '../components/site-creation-overview/models';
import {
	filenameFromContentDisposition,
	SC_API_URL,
	SiteCreationService,
} from './site-creation.service';

describe('SiteCreationService external stage package APIs', () => {
	let service: SiteCreationService;
	let http: HttpTestingController;

	beforeEach(() => {
		TestBed.configureTestingModule({
			providers: [provideHttpClient(), provideHttpClientTesting()],
		});
		service = TestBed.inject(SiteCreationService);
		http = TestBed.inject(HttpTestingController);
	});

	afterEach(() => {
		http.verify();
	});

	it('should GET the external stage detail', () => {
		// BE omits null fields; lifecycle status lives on overview processStages.
		const response: ExternalStageDTO = {
			packageAvailable: true,
			guidanceText:
				'Raise a ServiceNow ticket in the Central Finance / PC-CC queue, attaching the downloaded package. When Central Finance replies with your CFIN Site Code, enter it here with the Enter Code action.',
		};

		let actual: ExternalStageDTO | undefined;
		service.getExternalStage('SCR-00031', 'PROFIT_COST_CENTRE').subscribe(dto => {
			actual = dto;
		});

		const req = http.expectOne(
			`${SC_API_URL}requests/SCR-00031/stages/PROFIT_COST_CENTRE`,
		);
		expect(req.request.method).toBe('GET');
		req.flush(response);
		expect(actual).toEqual(response);
	});

	it('should GET the package as a blob response', () => {
		service.downloadStagePackage('SCR-00031', 'PROFIT_COST_CENTRE').subscribe(response => {
			expect(response.body).toBeInstanceOf(Blob);
			expect(response.headers.get('Content-Disposition')).toContain('CC-PC_SCR-00031.xlsx');
		});

		const req = http.expectOne(
			`${SC_API_URL}requests/SCR-00031/stages/PROFIT_COST_CENTRE/package`,
		);
		expect(req.request.method).toBe('GET');
		expect(req.request.responseType).toBe('blob');
		req.flush(new Blob(['xlsx']), {
			headers: {
				'Content-Disposition': 'attachment; filename="CC-PC_SCR-00031.xlsx"',
			},
		});
	});
});

describe('filenameFromContentDisposition', () => {
	it('parses a quoted filename', () => {
		expect(
			filenameFromContentDisposition('attachment; filename="CC-PC_LHR0012_SCR-00143.xlsx"'),
		).toBe('CC-PC_LHR0012_SCR-00143.xlsx');
	});

	it('parses filename*', () => {
		expect(
			filenameFromContentDisposition(
				"attachment; filename*=UTF-8''CC-PC_LHR0012_SCR-00143.xlsx",
			),
		).toBe('CC-PC_LHR0012_SCR-00143.xlsx');
	});

	it('falls back when filename* cannot be URI-decoded', () => {
		const spy = jest.spyOn(globalThis, 'decodeURIComponent').mockImplementation(() => {
			throw new URIError('bad');
		});
		expect(
			filenameFromContentDisposition("attachment; filename*=UTF-8''bad%filename.xlsx"),
		).toBe('bad%filename.xlsx');
		spy.mockRestore();
	});

	it('returns null for a missing header or unmatched filename', () => {
		expect(filenameFromContentDisposition(null)).toBeNull();
		expect(filenameFromContentDisposition('inline')).toBeNull();
	});
});
