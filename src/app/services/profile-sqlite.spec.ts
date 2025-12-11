import { TestBed } from '@angular/core/testing';

import { ProfileSqlite } from './profile-sqlite';

describe('ProfileSqlite', () => {
  let service: ProfileSqlite;

  beforeEach(() => {
    TestBed.configureTestingModule({});
    service = TestBed.inject(ProfileSqlite);
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });
});
