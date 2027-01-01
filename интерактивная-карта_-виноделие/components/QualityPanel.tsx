
import React from 'react';
import { AppState, Step, WineMode } from '../types';
import { ThermometerIcon, CheckIcon, XIcon } from './Icons';
import { getPotentialAlcohol, getAcidityProfile, getTemperatureProfile } from '../simulation';

interface QualityPanelProps {
  state: AppState;
  onOpenDictionary?: () => void;
  onRestart?: () => void;
}

const QualityPanel: React.FC<QualityPanelProps> = ({ state, onOpenDictionary, onRestart }) => {
  const potentialAlcohol = getPotentialAlcohol(state.grapeSugar);
  const acidityProfile = getAcidityProfile(state.grapeAcidity);
  const temperatureProfile = getTemperatureProfile(state.fermentationTemp);

  const getTasteAroma = () => {
    if (state.currentStep === Step.PREPARATION) return state.isCrushed ? "Аромат свежераздавленных ягод, косточки." : "Сырье еще не обработано.";
    if (state.wineMode === WineMode.SPARKLING) {
        if (state.isDisgorged) return "Осадок удалён; вино готово к финальной укупорке. Качество букета определяется параметрами партии и итоговым аудитом.";
        if (state.isFrozen) return "Стабилизированная база, готовность к очистке от осадка.";
        if (state.isTirageBottled) return "Тиражная смесь внесена; начинается вторичное брожение в бутылке.";
    }
    if (temperatureProfile.status === "hot") return "Высокая температура: модель отмечает риск потери части летучих ароматических веществ.";
    if (state.isFiltered && state.agingWeeks >= 4) return "Благородный профиль: ваниль, шоколад, мягкие танины дуба.";
    if (state.isFiltered) return `Очищенный профиль. ${temperatureProfile.description}; кислотность: ${acidityProfile.description}.`;
    return "Стадия формирования органолептического профиля.";
  };

  const getClarityText = () => {
    if (state.isFiltered) return "КРИСТАЛЬНОЕ / БЛЕСК";
    if (state.isCleaning) return "ТОНКАЯ ОЧИСТКА...";
    if (state.isPressed) return "ИНТЕНСИВНО МУТНОЕ";
    if (state.isCrushed) return "ПЛОТНАЯ СУСПЕНЗИЯ";
    return "НЕОБРАБОТАННОЕ СЫРЬЕ";
  };

  return (
    <div className="w-full md:w-96 bg-white border-l border-stone-200 p-10 flex flex-col gap-10 shadow-2xl h-full relative z-10">
      <div className="space-y-2">
          <h2 className="text-3xl font-black text-stone-950 tracking-tighter uppercase leading-none">АНАЛИТИКА</h2>
          <div className="h-1.5 w-16 bg-rose-950 rounded-full"></div>
      </div>
      
      <div className="space-y-8 flex-grow overflow-y-auto pr-2 custom-scrollbar">
        <div className="group">
          <div className="flex items-center justify-between text-[11px] text-stone-400 uppercase font-black mb-3"><span>ТЕРМОСТАТ</span><ThermometerIcon className="w-5 h-5" /></div>
          <div className={`text-5xl font-black tracking-tighter ${state.fermentationTemp > 30 ? 'text-red-600 animate-pulse' : 'text-stone-950'}`}>{state.fermentationTemp}°C</div>
          <div className="mt-3 p-4 bg-stone-50 rounded-2xl border text-[10px] font-black text-stone-500 uppercase leading-relaxed">
              {temperatureProfile.status === "cold" ? "НИЗКАЯ ТЕМПЕРАТУРА: БРОЖЕНИЕ ЗАМЕДЛЕНО" : temperatureProfile.status === "hot" ? "ВЫСОКАЯ ТЕМПЕРАТУРА: РИСК ПОТЕРИ АРОМАТИКИ" : temperatureProfile.status === "warm" ? "ПОВЫШЕННАЯ ТЕМПЕРАТУРА: ТЕМП НИЖЕ УСЛОВНОГО МАКСИМУМА" : temperatureProfile.status === "optimal" ? "УСЛОВНЫЙ МАКСИМУМ СКОРОСТИ БРОЖЕНИЯ" : "УМЕРЕННЫЙ ТЕМП БРОЖЕНИЯ В УЧЕБНОЙ МОДЕЛИ"}
          </div>
        </div>

        <div className="p-5 bg-amber-50/70 rounded-2xl border border-amber-100 space-y-3">
          <div className="text-[11px] text-stone-500 uppercase font-black">ПАРАМЕТРЫ ПАРТИИ</div>
          <div className="flex justify-between text-sm"><span className="text-stone-500">Сахаристость</span><strong>{state.grapeSugar} °Brix</strong></div>
          <div className="flex justify-between text-sm"><span className="text-stone-500">Потенциальная крепость</span><strong>≈ {potentialAlcohol.toFixed(1)}% об.</strong></div>
          <div className="flex justify-between text-sm"><span className="text-stone-500">Кислотность</span><strong>{state.grapeAcidity} г/л</strong></div>
          <p className="text-xs text-stone-600">{acidityProfile.description}</p>
          <div className="flex justify-between text-sm"><span className="text-stone-500">Состояние ягод</span><strong>{state.grapeHealth}%</strong></div>
          <p className="text-[10px] text-stone-400">Оценка крепости: °Brix × 0,55. Приближение для обучения, не лабораторный прогноз.</p>
        </div>

        <div>
          <div className="flex items-center justify-between text-[11px] text-stone-400 uppercase font-black mb-3"><span>СТАТУС ТАРЫ</span><CheckIcon className="w-5 h-5" /></div>
          <div className={`text-xl font-black uppercase ${!state.isBottled ? 'text-stone-400' : state.isHermetic ? 'text-green-600' : 'text-rose-600 animate-pulse'}`}>
            {!state.isBottled ? 'НЕ УКУПОРЕНО' : state.isHermetic ? 'ГЕРМЕТИЧНО' : 'РИСК ОКИСЛЕНИЯ'}
          </div>
        </div>

        <div>
          <div className="flex items-center justify-between text-[11px] text-stone-400 uppercase font-black mb-3"><span>ЧИСТОТА ПРОДУКТА</span></div>
          <div className="text-xl font-black text-stone-950 uppercase border-l-4 border-rose-200 pl-4">{getClarityText()}</div>
        </div>

        <div>
          <div className="flex items-center justify-between text-[11px] text-stone-400 uppercase font-black mb-3"><span>ТЕХНОЛОГИЧЕСКИЙ ПРОФИЛЬ</span></div>
          <div className="text-md font-bold text-stone-800 leading-tight italic bg-stone-50 p-6 rounded-3xl border border-stone-100">«{getTasteAroma()}»</div>
        </div>

        {state.wineMode === WineMode.SPARKLING && state.currentStep === Step.FREEZING && (
           <div className="p-4 bg-sky-50 border-2 border-sky-100 rounded-2xl animate-pulse">
              <span className="text-[10px] font-black text-sky-800 uppercase">Сенсор криостата: {state.isFrozen ? 'ЗАМОРОЖЕНО' : 'ОЖИДАНИЕ...'}</span>
           </div>
        )}
      </div>

      <div className="mt-auto pt-8 border-t border-stone-100">
        <button onClick={onRestart} className="w-full flex items-center justify-center gap-3 py-4 bg-stone-100 text-stone-900 rounded-2xl transition-all hover:bg-rose-50 hover:text-rose-700 font-black text-[10px] uppercase shadow-sm"><XIcon className="w-5 h-5" /><span>СБРОСИТЬ ТЕХПРОЦЕСС</span></button>
      </div>
    </div>
  );
};

export default QualityPanel;
