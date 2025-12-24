import { useCalculations } from "@/hooks/use-calculations";
import { Link } from "wouter";
import { ArrowLeft, Calendar, TrendingUp } from "lucide-react";
import { format } from "date-fns";
import { Button } from "@/components/ui/button";

export default function History() {
  const { data: calculations, isLoading } = useCalculations();

  return (
    <div className="min-h-screen bg-slate-50 py-12 px-4 font-sans">
      <div className="max-w-4xl mx-auto">
        <div className="flex items-center justify-between mb-8">
          <div className="flex items-center gap-4">
             <Link href="/">
               <Button variant="ghost" size="icon" className="rounded-full">
                 <ArrowLeft size={20} />
               </Button>
             </Link>
             <h1 className="text-3xl font-display font-bold text-slate-800">계산 기록</h1>
          </div>
        </div>

        {isLoading ? (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
             {[1,2,3,4].map(i => (
               <div key={i} className="h-40 bg-white rounded-2xl animate-pulse" />
             ))}
          </div>
        ) : !calculations?.length ? (
          <div className="text-center py-20 bg-white rounded-3xl border border-slate-100 shadow-sm">
             <div className="bg-slate-50 w-16 h-16 rounded-full flex items-center justify-center mx-auto mb-4">
                <TrendingUp className="text-slate-300" size={32} />
             </div>
             <h3 className="text-lg font-bold text-slate-700">아직 계산 기록이 없습니다</h3>
             <p className="text-slate-400 mt-2 mb-6">첫 번째 계산을 저장하면 여기에 나타납니다.</p>
             <Link href="/">
               <Button>계산기로 가기</Button>
             </Link>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {calculations.map((calc) => {
              const result = calc.result as any;
              const inputs = calc.inputs as any;
              
              return (
                <div key={calc.id} className="bg-white rounded-2xl p-6 shadow-sm border border-slate-100 hover:shadow-md transition-all">
                  <div className="flex justify-between items-start mb-4 border-b border-slate-50 pb-4">
                    <div className="flex items-center gap-2 text-xs text-slate-400">
                      <Calendar size={14} />
                      {format(new Date(calc.createdAt || new Date()), "PPP p")}
                    </div>
                    <div className={`px-2 py-1 rounded-full text-xs font-bold ${
                      result.bepRoas > 1000 ? 'bg-orange-50 text-orange-600' : 
                      result.bepRoas < 200 ? 'bg-blue-50 text-blue-600' : 
                      'bg-green-50 text-green-600'
                    }`}>
                      ROAS {Math.round(result.bepRoas)}%
                    </div>
                  </div>
                  
                  <div className="grid grid-cols-2 gap-4 text-sm">
                     <div>
                       <div className="text-slate-400 text-xs uppercase tracking-wider mb-1">판매가</div>
                       <div className="font-mono font-medium text-slate-700">{inputs.sellingPrice.toLocaleString()} ₩</div>
                     </div>
                     <div>
                       <div className="text-slate-400 text-xs uppercase tracking-wider mb-1">목표 판매량</div>
                       <div className="font-mono font-medium text-slate-700">{inputs.targetQuantity} 개</div>
                     </div>
                     <div>
                       <div className="text-slate-400 text-xs uppercase tracking-wider mb-1">개당 이익</div>
                       <div className="font-mono font-medium text-slate-700">{Math.round(result.profitBeforeAds).toLocaleString()} ₩</div>
                     </div>
                     <div>
                       <div className="text-slate-400 text-xs uppercase tracking-wider mb-1">총 고정비</div>
                       <div className="font-mono font-medium text-slate-700">
                         {(inputs.mode === 'lite' ? inputs.fixedTotalLite : 
                           (inputs.labor + inputs.rent + inputs.solution + inputs.fixedEtc)
                         ).toLocaleString()} ₩
                       </div>
                     </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
