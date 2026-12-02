import { TestBed } from '@angular/core/testing';
import { ActivatedRouteSnapshot, Router, RouterStateSnapshot, UrlTree } from '@angular/router';
import { FakeFirebaseGateway, provideFakeBackends } from '../../testing/fake-backends';
import { ownerGuard } from './owner.guard';

describe('ownerGuard', () => {
  function run(signedIn: boolean) {
    const gateway = new FakeFirebaseGateway();
    gateway.signedIn = signedIn;
    TestBed.configureTestingModule({ providers: provideFakeBackends(gateway) });
    return TestBed.runInInjectionContext(() =>
      ownerGuard({} as ActivatedRouteSnapshot, {} as RouterStateSnapshot),
    ) as Promise<boolean | UrlTree>;
  }

  it('should let the owner in', async () => {
    expect(await run(true)).toBe(true);
  });

  it('should send anyone without a session to the login page', async () => {
    const result = await run(false);
    expect(result).toBeInstanceOf(UrlTree);
    expect(TestBed.inject(Router).serializeUrl(result as UrlTree)).toBe('/login');
  });
});
