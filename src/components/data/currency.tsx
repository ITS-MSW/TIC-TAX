import {
  createContext,
  useContext,
  useEffect,
  useRef,
  useState,
  type PropsWithChildren,
  type Dispatch,
  type SetStateAction,
} from "react";
import { AppState } from "react-native";
import { useNetworkState } from "expo-network";

type Quote = { usd: number; expires: number };

const CurrencyContext = createContext({
  usdRate: null as number | null,
  available: false,
  toggle: () => {},
});

const BalanceVisibility = createContext<
  [boolean, Dispatch<SetStateAction<boolean>>]
>([false, () => {}]);
export const useBalanceVisibility = () => useContext(BalanceVisibility);

export const useCurrency = () => useContext(CurrencyContext);

export function CurrencyProvider({ children }: PropsWithChildren) {
  const visibility = useState(false);
  const network = useNetworkState();
  const online = network.isInternetReachable ?? network.isConnected ?? false;
  const cache = useRef<Quote | null>(null);
  const [rate, setRate] = useState<number | null>(null);
  const [dollars, setDollars] = useState(false);

  if (!online && dollars) setDollars(false);

  useEffect(() => {
    if (!online) return;
    let active = true;
    let pending = false;
    let retryAfter = 0;
    let timer: ReturnType<typeof setTimeout>;
    let request: AbortController | undefined;

    async function refresh() {
      if (!active || pending) return;
      clearTimeout(timer);
      const quote = cache.current;
      if (quote && quote.expires > Date.now()) {
        setRate(quote.usd);
        timer = setTimeout(refresh, quote.expires - Date.now());
        return;
      }
      setRate(null);
      if (retryAfter > Date.now()) {
        timer = setTimeout(refresh, retryAfter - Date.now());
        return;
      }
      pending = true;
      request = new AbortController();
      const timeout = setTimeout(() => request?.abort(), 10000);
      try {
        const response = await fetch("https://open.er-api.com/v6/latest/MAD", {
          signal: request.signal,
        });
        if (!response.ok) {
          if (response.status === 429) retryAfter = Date.now() + 20 * 60000;
          throw new Error("Rate unavailable");
        }
        const data = await response.json();
        const usd = data.rates?.USD;
        const expires = data.time_next_update_unix * 1000;
        if (
          data.result !== "success" ||
          data.base_code !== "MAD" ||
          !Number.isFinite(usd) ||
          usd <= 0 ||
          !Number.isSafeInteger(expires) ||
          expires <= Date.now()
        ) {
          throw new Error("Invalid MAD quote");
        }
        if (active) {
          cache.current = { usd, expires };
          setRate(usd);
          timer = setTimeout(refresh, expires - Date.now());
        }
      } catch {
        if (active) {
          setDollars(false);
          retryAfter = Math.max(retryAfter, Date.now() + 60000);
          timer = setTimeout(refresh, retryAfter - Date.now());
        }
      } finally {
        clearTimeout(timeout);
        pending = false;
      }
    }

    void refresh();
    const listener = AppState.addEventListener("change", (state) => {
      if (state === "active") void refresh();
    });
    return () => {
      active = false;
      clearTimeout(timer);
      request?.abort();
      listener.remove();
    };
  }, [online]);

  const available = online && rate !== null;
  return (
    <CurrencyContext.Provider
      value={{
        usdRate: available && dollars ? rate : null,
        available,
        toggle: () => {
          if (available) setDollars((value) => !value);
        },
      }}
    >
      <BalanceVisibility.Provider value={visibility}>
        {children}
      </BalanceVisibility.Provider>
    </CurrencyContext.Provider>
  );
}
