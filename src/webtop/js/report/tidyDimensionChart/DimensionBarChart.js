import React, {Component} from 'react';
import * as chartUtility from '../../utilities/chartUtility';
import * as webtopUtility from '../../utilities/webtopUtility';
import { BarChart, XAxis, YAxis, Tooltip, Bar, Label,Line, Text, Cell, ReferenceLine, CartesianAxis } from 'recharts';

class XAxisTick extends Component{
  render () {
    const {x, y, stroke, payload} = this.props;
    const blackColor = webtopUtility.getBlackColor();
   	return (
    	<g transform={`translate(${x},${y})`}>
        <text x={0} y={0} dy={4} textAnchor="end" fill={blackColor} transform="rotate(270) scale(0.5)">{payload.value}</text>
      </g>
    );
  }
}

class YAxisTick extends Component{
  render () {
    const {x, y, stroke, payload} = this.props;
    const blackColor = webtopUtility.getBlackColor();
   	return (
    	<g transform={`translate(${x},${y})`}>
        <text x={0} y={0} dy={-10} textAnchor="end" fill={blackColor} transform="scale(0.5)">{payload.value}</text>
      </g>
    );
  }
}

class DimensionBarChart extends Component {

    render(){
        const { dataSource, isTooltip=true } = this.props;

        const { specUpper, specLower, barColors, chartData, maxValue, minValue } = this.parseDimensionData();
    
        const dataLength = chartData.length;
        if(!dataLength){
            return null;
        }
      
        const redColor = webtopUtility.getRedColor();
        const blackColor = webtopUtility.getBlackColor();

        const interval = dataLength > 14 ? 'preserveStartEnd' : 0;

        return (
            <BarChart width={132} height={50} data={chartData} margin={{top: 2}}>
                <XAxis dataKey='name' tick={<XAxisTick/>} height={20} interval={interval} tickSize={3}/>
                <YAxis domain={[minValue,maxValue]} tick={<YAxisTick/>} width={20} tickSize={3} interval={0}/>
                {isTooltip && <Tooltip wrapperStyle={{top: -70}}/>}
                {maxValue && <ReferenceLine y={maxValue} stroke={blackColor}/>}
                <ReferenceLine y={0} stroke={blackColor}/>
                <ReferenceLine y={specUpper} stroke={redColor} strokeDasharray="3 3" />
                <ReferenceLine y={specLower} stroke={redColor} strokeDasharray="3 3" />
                <Bar dataKey="deviation" isAnimationActive={false}>
                    {
                        chartData.map((entry, index) => (
                            <Cell key={`cell-${index}`} fill={barColors[index]}/>
                        ))
                    }
                </Bar>
            </BarChart>
        )
    }

    parseDimensionData(){
        const { dataSource } = this.props;
        let maxValue = null;
        let minValue = null;
        let chartData = [];
        let barColors = [];
        let specUpper = null;
        let specLower = null;
        if(dataSource){
            let {dimensions} = dataSource;
            dimensions && dimensions.forEach((dimension,dimensionIndex) => {
                const {tolerances,metrics} = dimension;
                let tolerance =  {};
                if(tolerances){
                    tolerances.forEach(item => {
                        tolerance[item.code] = item.value;
                    });
                    maxValue = tolerance.SpecUpper;
                    minValue = tolerance.SpecLower;
                    specUpper = tolerance.SpecUpper || 0;
                    specLower = tolerance.SpecLower || 0;
                }
                metrics && metrics.forEach(function (metric) {
                    if (metric.dimensionId == dimension.id) {
                        let value = metric.deviation || 0;
                        if(metric.flag == 1 || metric.flag == 4 || metric.flag == 8){
                            let barColor = webtopUtility.getGreenColor();
                            if(value != null){
                                if(maxValue != null){
                                    maxValue = maxValue > value ? maxValue : value;
                                }else{
                                    maxValue = value;
                                }
                                if(minValue != null){
                                    minValue = minValue < value ? minValue : value;
                                }else{
                                    minValue = value;
                                }
                            }
                            if(chartUtility.isSpecToleranceSet(tolerance) && value > tolerance.SpecUpper){
                                barColor = webtopUtility.getRedColor();
                            }
                            if(chartUtility.isSpecToleranceSet(tolerance) && tolerance.SpecLower > value){
                                barColor = webtopUtility.getBlueColor();
                            }
                            if(metric.flag == 4 || metric.flag == 8){
                                barColor = webtopUtility.getGrayColor();
                            }
                            const xValue = value && value > 0 ? '+' + value : value;
                            chartData.push({
                                name: xValue,
                                deviation: value
                            });
                            barColors.push(barColor);
                        }else{
                            const xValue = value && value > 0 ? '+' + value : value;
                            chartData.push({
                                name: xValue,
                                deviation: value
                            });
                            barColors.push(webtopUtility.getGrayColor());
                        }
                    }
                });
                maxValue = (maxValue + 0.2).toFixed(2) * 1;
                minValue = (minValue - 0.2).toFixed(2) * 1;
                const dataLength = chartData.length;
                if(dataLength < 14){
                    for(let i=0; i < 14 - dataLength; i++){
                        chartData.push({
                            name: 0,
                            deviation: 0
                        });
                        barColors.push(webtopUtility.getGrayColor());
                    }
                }
            });
        }
        return {specUpper,specLower,barColors,chartData,maxValue,minValue};
    }
}

module.exports = DimensionBarChart;