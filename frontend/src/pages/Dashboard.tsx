import { useState, useEffect, useMemo, useCallback, useRef } from "react";
import { getTokens, type Token } from "../api/tokens";
import { getLatestPrices } from "../api/prices";
import { Spinner } from "../components/Spinner/Spinner";
import { useWebsocket } from "../contexts/websocket-context";

type PriceMap = Record<string, number>;

const ErrorMessage = ({ message }: { message: string }) => (
  <div
    className="bg-red-100 border-l-4 border-red-500 text-red-700 p-4 rounded-lg my-4"
    role="alert"
  >
    <p className="font-bold">An Error Occurred</p>
    <p>{message}</p>
  </div>
);

const PairSelector = ({
  tokens,
  selectedBase,
  setSelectedBase,
  selectedQuote,
  setSelectedQuote,
  onSwap,
}: {
  tokens: Token[];
  selectedBase: string;
  setSelectedBase: (symbol: string) => void;
  selectedQuote: string;
  setSelectedQuote: (symbol: string) => void;
  onSwap: () => void;
}) => (
  <div className="flex items-center justify-center gap-4 my-8">
    <select
      value={selectedBase}
      onChange={(e) => setSelectedBase(e.target.value)}
      className="p-3 border-2 border-slate-300 rounded-lg text-lg font-semibold bg-white focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition"
    >
      {tokens.map((token) => (
        <option key={token.symbol} value={token.symbol}>
          {token.symbol}
        </option>
      ))}
    </select>

    <button
      onClick={onSwap}
      className="p-3 bg-slate-200 rounded-full hover:bg-slate-300 transition"
      title="Swap currencies"
    >
      <svg
        xmlns="http://www.w3.org/2000/svg"
        width="24"
        height="24"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
      >
        <path d="M8 3L4 7l4 4" />
        <path d="M4 7h16" />
        <path d="m16 21 4-4-4-4" />
        <path d="M20 17H4" />
      </svg>
    </button>

    <select
      value={selectedQuote}
      onChange={(e) => setSelectedQuote(e.target.value)}
      className="p-3 border-2 border-slate-300 rounded-lg text-lg font-semibold bg-white focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition"
    >
      {tokens.map((token) => (
        <option key={token.symbol} value={token.symbol}>
          {token.symbol}
        </option>
      ))}
    </select>
  </div>
);

const PriceDisplay = ({
  baseSymbol,
  quoteSymbol,
  calculatedPrice,
}: {
  baseSymbol: string;
  quoteSymbol: string;
  calculatedPrice: number | null;
}) => {
  const [priceChangeStatus, setPriceChangeStatus] = useState("none");
  const prevPriceRef = useRef<number | null>(null);

  useEffect(() => {
    if (prevPriceRef.current !== null && calculatedPrice !== null) {
      if (calculatedPrice > prevPriceRef.current) {
        setPriceChangeStatus("up");
      } else if (calculatedPrice < prevPriceRef.current) {
        setPriceChangeStatus("down");
      }
    }
    prevPriceRef.current = calculatedPrice;
  }, [calculatedPrice]);

  useEffect(() => {
    if (priceChangeStatus !== "none") {
      const timer = setTimeout(() => setPriceChangeStatus("none"), 1000);
      return () => clearTimeout(timer);
    }
  }, [priceChangeStatus]);

  if (calculatedPrice === null) {
    return (
      <div className="text-center text-slate-500">Calculating price...</div>
    );
  }

  const bgColorClass =
    priceChangeStatus === "up"
      ? "bg-green-300"
      : priceChangeStatus === "down"
      ? "bg-red-300"
      : "bg-white";

  return (
    <div
      className={`text-center p-8 rounded-xl shadow-lg transition-colors duration-1000 ease-out ${bgColorClass}`}
    >
      <div className="text-slate-500 font-medium text-lg">1 {baseSymbol} =</div>
      <div className="text-5xl font-bold text-slate-800 my-2 tracking-tight">
        {calculatedPrice.toLocaleString(undefined, {
          maximumFractionDigits: 6,
        })}{" "}
        {quoteSymbol}
      </div>
      <div className="text-slate-400 font-medium">
        1 {quoteSymbol} ={" "}
        {(1 / calculatedPrice).toLocaleString(undefined, {
          maximumFractionDigits: 6,
        })}{" "}
        {baseSymbol}
      </div>
    </div>
  );
};

export default function CryptoPriceViewer() {
  const [tokens, setTokens] = useState<Token[]>([]);
  const [prices, setPrices] = useState<PriceMap>({});
  const [selectedBase, setSelectedBase] = useState<string>("TON");
  const [selectedQuote, setSelectedQuote] = useState<string>("USDT");
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const socket = useWebsocket();

  useEffect(() => {
    const fetchInitialData = async () => {
      try {
        setIsLoading(true);
        const [fetchedTokens, latestPrices] = await Promise.all([
          getTokens(),
          getLatestPrices(),
        ]);

        setTokens(fetchedTokens);

        const initialPriceMap = latestPrices.reduce((acc, price) => {
          acc[price.symbol] = Number(price.price);
          return acc;
        }, {} as PriceMap);

        const knownStablecoins = ["USDT", "USDC", "DAI"];
        fetchedTokens.forEach((token) => {
          if (
            knownStablecoins.includes(token.symbol) &&
            !initialPriceMap[token.symbol]
          ) {
            initialPriceMap[token.symbol] = 1.0;
          }
        });

        setPrices(initialPriceMap);

        const availableTokensWithPrice = fetchedTokens.filter(
          (token) => initialPriceMap[token.symbol]
        );

        if (availableTokensWithPrice.length >= 2) {
          if (
            !initialPriceMap[selectedBase] ||
            !initialPriceMap[selectedQuote]
          ) {
            setSelectedBase(availableTokensWithPrice[0].symbol);
            setSelectedQuote(availableTokensWithPrice[1].symbol);
          }
        } else if (fetchedTokens.length > 0) {
          setError(
            "Not enough price data available from the API to form a trading pair."
          );
        }
      } catch (e) {
        setError(
          "Could not load initial data. Please ensure the backend server is running and accessible."
        );
      } finally {
        setIsLoading(false);
      }
    };

    fetchInitialData();
  }, []);

  useEffect(() => {
    if (!socket) return;

    function onConnect() {
      if (tokens.lxength > 0) {
        const symbols = tokens.map((t) => t.symbol);
        socket.emit("join-rooms", symbols);
      }
    }
    function onPriceUpdate(newPrice: {
      price_usd: number;
      provider_id: number;
      symbol: string;
      token_id: number;
    }) {
      const priceAsNumber = Number(newPrice.price_usd);
      setPrices((currentPrices) => ({
        ...currentPrices,
        [newPrice.symbol]: priceAsNumber,
      }));
    }

    socket.on("connect", onConnect);
    socket.on("price-update", onPriceUpdate);

    if (socket.connected) {
      onConnect();
    }

    return () => {
      socket.off("connect", onConnect);
      socket.off("price-update", onPriceUpdate);
    };
  }, [socket, tokens]);

  const calculatedPrice = useMemo(() => {
    const basePrice = prices[selectedBase];
    const quotePrice = prices[selectedQuote];

    if (basePrice && quotePrice && selectedBase !== selectedQuote) {
      return basePrice / quotePrice;
    }
    if (selectedBase === selectedQuote) {
      return 1;
    }
    return null;
  }, [selectedBase, selectedQuote, prices]);

  const handleSwap = useCallback(() => {
    const oldBase = selectedBase;
    setSelectedBase(selectedQuote);
    setSelectedQuote(oldBase);
  }, [selectedBase, selectedQuote]);

  if (isLoading) {
    return (
      <div className="flex items-center justify-center min-h-screen bg-slate-50">
        <div className="text-center">
          <Spinner />
          <p className="mt-4 text-slate-500">Loading initial data...</p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="flex items-center justify-center min-h-screen bg-slate-50">
        <div className="container mx-auto p-8">
          <ErrorMessage message={error} />
        </div>
      </div>
    );
  }

  return (
    <div className="bg-slate-100 min-h-screen flex items-center justify-center font-sans">
      <div className="container mx-auto p-4">
        <div className="max-w-2xl mx-auto">
          <header className="text-center mb-6">
            <h1 className="text-5xl font-bold text-slate-800">
              Crypto Price Viewer
            </h1>
            <p className="text-slate-500 text-lg mt-2">
              Real-time price data for any pair.
            </p>
          </header>

          <PairSelector
            tokens={tokens}
            selectedBase={selectedBase}
            setSelectedBase={setSelectedBase}
            selectedQuote={selectedQuote}
            setSelectedQuote={setSelectedQuote}
            onSwap={handleSwap}
          />

          <PriceDisplay
            baseSymbol={selectedBase}
            quoteSymbol={selectedQuote}
            calculatedPrice={calculatedPrice}
          />
        </div>
      </div>
    </div>
  );
}
