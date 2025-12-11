import { TestBed } from '@angular/core/testing';

import { BandasSqlite } from './bandas-sqlite';

describe('BandasSqlite', () => {
  let service: BandasSqlite;

  beforeEach(() => {
    TestBed.configureTestingModule({});
    service = TestBed.inject(BandasSqlite);
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });
});
