import React, {Component} from 'react';
import * as chartUtility from '../../utilities/chartUtility';
import * as reduxUtility from '../../utilities/reduxUtility';
import * as webtopUtility from '../../utilities/webtopUtility';
import { BarChart, XAxis, YAxis, Tooltip, Bar, Label,Line, Text, Cell, ReferenceLine, CartesianAxis } from 'recharts';

class XAxisTick extends Component {
  render () {
    const {x, y, stroke, payload} = this.props;
    const blackColor = webtopUtility.getBlackColor();
    const fontStyle = {
        fontSize: 12, 
        fontFamily: 'Arial',
    };
   	return (
    	<g transform={`translate(${x},${y})`}>
        <text x={0} y={0} dy={4} textAnchor="end" fill={blackColor} transform="rotate(270) scale(0.5)" style={fontStyle}>{payload.value}</text>
      </g>
    );
  }
}

class YAxisTick extends Component {
  render () {
    const {x, y, stroke, payload} = this.props;
    const blackColor = webtopUtility.getBlackColor();
    const fontStyle = {
        fontSize: 12, 
        fontFamily: 'Arial',
    };
   	return (
    	<g transform={`translate(${x},${y})`}>
        <text x={0} y={0} dy={5} textAnchor="end" fill={blackColor} transform="scale(0.5)" style={fontStyle}>{payload.value}</text>
      </g>
    );
  }
}

class CustomTooltip extends Component {

  render() {
    const { active, title } = this.props;
    if (active) {
      const { payload, label } = this.props;
      const subPayload = payload[0] && payload[0].payload;
      const color = subPayload && subPayload.barColor;
      return (
        <div className="custom-tooltip v-custom-tooltip-container" >
            <span className="v-custom-tooltip-mark" style={{backgroundColor: color}}></span>{`${title} : ${payload[0].value}`}
        </div>
      );
    }

    return null;
  }
}

class DimensionBarChart extends Component {

    render(){
        const { dataSource, isTooltip=true, lang } = this.props;

        const { specUpper, specLower, barColors, chartData, maxValue, minValue, centerLine } = this.parseDimensionData();
    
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
                {isTooltip && <Tooltip wrapperStyle={{top: -30}} content={<CustomTooltip title={lang.deviation}/>}/>}
                {maxValue && <ReferenceLine y={maxValue} stroke={blackColor}/>}
                <ReferenceLine y={centerLine} stroke={blackColor}/>
                <ReferenceLine y={specUpper} stroke={redColor} strokeDasharray="3 3" />
                <ReferenceLine y={specLower} stroke={redColor} strokeDasharray="3 3" />
                <Bar dataKey="deviation" isAnimationActive={false}>
                    {
                        chartData.map((entry, index) => (
                            <Cell key={`cell-${index}`} fill={barColors[index]} stroke={'#000000'}  strokeWidth={0.5}/>
                        ))
                    }
                </Bar>
            </BarChart>
        )
    }

    parseDimensionData(){
        const { dataSource } = this.props;
        let centerLine = 0;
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
                    maxValue = tolerance.SpecUpper && tolerance.SpecUpper * 2;
                    minValue = tolerance.SpecLower && tolerance.SpecLower * 2;
                    specUpper = tolerance.SpecUpper || 0;
                    specLower = tolerance.SpecLower || 0;
                    centerLine = (specUpper + specLower) / 2;
                }
                metrics && metrics.forEach(function (metric) {
                    if (metric.dimensionId == dimension.id) {
                        let value = metric.deviation || 0;
                        if(metric.flag == 1 || metric.flag == 4 || metric.flag == 8){
                            let barColor = webtopUtility.getGreenColor();
                            if(chartUtility.isSpecToleranceSet(tolerance) && value > tolerance.SpecUpper){
                                barColor = webtopUtility.getRedColor();
                            }
                            if(chartUtility.isSpecToleranceSet(tolerance) && tolerance.SpecLower > value){
                                barColor = webtopUtility.getBlueColor();
                            }
                            if(metric.flag == 4 || metric.flag == 8){
                                barColor = webtopUtility.getGrayColor();
                            }
                            const xValue = value && value > 0 ? '+' + value.toFixed(2) : value.toFixed(2);
                            chartData.push({
                                name: xValue,
                                deviation: value,
                                barColor: barColor
                            });
                            barColors.push(barColor);
                        }else{
                            const xValue = value && value > 0 ? '+' + value.toFixed(2) : value.toFixed(2);
                            chartData.push({
                                name: xValue,
                                deviation: value,
                                barColor: webtopUtility.getGrayColor()
                            });
                            barColors.push(webtopUtility.getGrayColor());
                        }
                    }
                });
                const dataLength = chartData.length;
                if(dataLength < 14){
                    for(let i=0; i < 14 - dataLength; i++){
                        chartData.push({
                            name: '',
                            deviation: '',
                            barColor: null
                        });
                        barColors.push(webtopUtility.getGrayColor());
                    }
                }
            });
        }
        return {specUpper,specLower,barColors,chartData,maxValue,minValue,centerLine};
    }
}

export default reduxUtility.connectComponent({
    component: DimensionBarChart,
    stateProps: [
        'lang'
    ],
    actionProps: [
        
    ]
});