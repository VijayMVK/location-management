import { AlertService } from 'app/core/services/alert.service';
import { LocationLayoutUtilsService } from './location-layout-utils.service';
import { TestBed } from '@angular/core/testing';


jest.mock('file-saver', () => ({

    saveAs: jest.fn()

}));

describe('LocationLayoutUtilsService', () => {
    let service: LocationLayoutUtilsService;
    let alertServiceMock: jest.Mocked<AlertService>;
    const mockSaveAs = require('file-saver').saveAs;

    beforeEach(() => {
        alertServiceMock = {
            error: jest.fn(),
            get: jest.fn(() => [])
        } as any;

        TestBed.configureTestingModule({
            providers: [
                LocationLayoutUtilsService,
                {provide: AlertService, useValue: alertServiceMock}
            ]
        }).compileComponents();

        service = TestBed.inject(LocationLayoutUtilsService);
        window.open = jest.fn();
    });

    describe('downloadPackage', () => {
        it('should create a Blob, call saveAs and open window with result', () => {
            const headers = {
                get: jest.fn().mockReturnValue('test-file.zip')

            };
            const mockResponse = {
                body: 'dummy content',
                headers
            };
            service.downloadPackage(mockResponse);

            expect(headers.get).toHaveBeenCalledWith('filename');
            expect(mockSaveAs).toHaveBeenCalledWith(expect.any(Blob), 'test-file.zip');
            expect(window.open).toHaveBeenCalled();
        });

    });

    describe('onErrorDownloadPackage', () => {
        it('should show default error if no error provided', () => {
            service.onErrorDownloadPackage(null);

            expect(alertServiceMock.error).toHaveBeenCalledWith(service.downloadPackageDefaultErrorMessage);
        });
    });
});
