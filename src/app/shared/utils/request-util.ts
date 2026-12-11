import { HttpParams } from '@angular/common/http';

export const createRequestOption = (req?: any): HttpParams => {
    let options: HttpParams = new HttpParams();
    if (req) {
        for (const key of Object.keys(req)) {
            if (key !== 'sort') {
                const value = req[key];
                options = options.set(key, value == null ? '' : value);
            }
        }
        if (req.sort) {
            for (const val of req.sort) {
                options = options.append('sort', val);
            }
        }
    }
    return options;
};
