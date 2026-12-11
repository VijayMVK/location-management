import { TestBed } from '@angular/core/testing';
import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { ExternalStageDTO } from '../components/site-creation-overview/models';
import { SC_API_URL, SiteCreationService } from './site-creation.service';

describe('SiteCreationService.enterStageCode', () => {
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

	it('should POST { code } to …/stages/{stageKey}/code', () => {
		const response: ExternalStageDTO = {
			startedAt: '2026-10-08T10:00:00Z',
			completedAt: '2026-10-09T12:00:00Z',
			code: 'CFIN-7788',
			entryDate: '2026-10-09T12:00:00Z',
			guidanceText: null,
			guidanceLink: null,
			packageAvailable: false,
		};

		let actual: ExternalStageDTO | undefined;
		service
			.enterStageCode('SCR-00143', 'PROFIT_COST_CENTRE', { code: 'CFIN-7788' })
			.subscribe(dto => {
				actual = dto;
			});

		const req = http.expectOne(
			`${SC_API_URL}requests/SCR-00143/stages/PROFIT_COST_CENTRE/code`,
		);
		expect(req.request.method).toBe('POST');
		expect(req.request.body).toEqual({ code: 'CFIN-7788' });
		req.flush(response);

		expect(actual).toEqual(response);
	});

	it('should encode the request code and stage key in the URL', () => {
		service.enterStageCode('SCR/001', 'PROFIT_COST_CENTRE', { code: 'X' }).subscribe();

		const req = http.expectOne(
			`${SC_API_URL}requests/${encodeURIComponent('SCR/001')}/stages/${encodeURIComponent('PROFIT_COST_CENTRE')}/code`,
		);
		expect(req.request.method).toBe('POST');
		req.flush({
			startedAt: null,
			completedAt: null,
			code: 'X',
			entryDate: null,
			guidanceText: null,
			guidanceLink: null,
			packageAvailable: false,
		} satisfies ExternalStageDTO);
	});
});
