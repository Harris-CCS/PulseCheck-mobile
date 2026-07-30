import { Injectable } from '@angular/core';
import { PulseHttpClientProvider } from '../providers/pulse-http-client/pulse-http-client';
import { BehaviorSubject, Subject } from 'rxjs/Rx';

@Injectable()
export class FavoritesService {
    private favorites;
    private favorites$: BehaviorSubject<any[]> = new BehaviorSubject(null);
    private favoriteChanged$: Subject<any> = new Subject<any>();

	constructor(
		private requestProvider: PulseHttpClientProvider
	) {}

    fetchFavorites() {
        return this.requestProvider.request(
            PulseHttpClientProvider.RequestType.GET,
            '/user/favorites/orders'
        ).map(data => {
            this.favorites = data || [];
            return this.favorites;
        });
    }

    removeFavorite(service) {
        if (this.favorites) {
            for (let i=0; i<this.favorites.length; i++) {
                if (service.Number == this.favorites[i].Number) {
                    this.favorites.splice(i, 1);
                    return i;
                }
            }
        }

        return -1;
    }

    addFavorite(service) {
        if (!service) {
            return;
        }

        this.favorites.push(service);
    }

    getOriginals() {
        return this.favorites;
    }

    getFavorites() {
        return this.favorites$;
    }

    getFavoriteChangeNotifier() {
        return this.favoriteChanged$;
    }
}
