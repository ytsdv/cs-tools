import { browser } from "$app/environment";

type Serializer<T> = {
    serialize: (value: T) => string;
    deserialize: (value: string) => T;
};

type StorageType = "local" | "session";

function getStorage(storageType: StorageType, window: Window & typeof globalThis): Storage {
    switch (storageType) {
        case "local":
            return window.localStorage;
        case "session":
            return window.sessionStorage;
    }
}

type PersistedStateOptions<T> = {
    /** The storage type to use. Defaults to `local`. */
    storage?: StorageType;
    /** The serializer to use. Defaults to `JSON.stringify` and `JSON.parse`. */
    serializer?: Serializer<T>;
};

export class PersistedState<T> {
    #current: T = $state()!;
    #key: string;
    #serializer: Serializer<T>;
    #storage?: Storage;
    #subscribe?: VoidFunction;

    constructor(key: string, initialValue: T, options: PersistedStateOptions<T> = {}) {
        const {
            storage: storageType = "local",
            serializer = { serialize: JSON.stringify, deserialize: JSON.parse },
        } = options;

        this.#current = initialValue;
        this.#key = key;
        this.#serializer = serializer;
        console.log("yo");

        if (!browser) return;
        console.log("yo2");

        const storage = getStorage(storageType, window);
        this.#storage = storage;

        const existingValue = storage.getItem(key);
        if (existingValue !== null) {
            this.#deserialize(existingValue);
        }
    }

    get current(): T {
        this.#subscribe?.();
        return this.#current;
    }

    set current(newValue: T) {
        this.#current = newValue;
        this.#serialize(newValue);
    }

    #deserialize(value: string): void {
        try {
            this.#current = this.#serializer.deserialize(value);
        } catch (error) {
            console.error(`Error when parsing "${value}" from persisted store "${this.#key}"`, error);
        }
    }

    #serialize(value: T): void {
        try {
            this.#storage?.setItem(this.#key, this.#serializer.serialize(value));
        } catch (error) {
            console.error(
                `Error when writing value from persisted store "${this.#key}" to ${this.#storage}`,
                error
            );
        }
    }
}