/**
 * Created by benyue.liu on 2017/5/12.
 */
import React, {Component} from 'react';

class ProductQualityTable extends Component {

    render(){
        const {data} = this.props;
        const {dimensions} = data || {};
        const dimensionCount = dimensions ? dimensions.length : 0;
        const {columns,dataSource} = this.getDimensionData() || {};
        const tableHeadTd = [];
        const tableHeadTitleTd = [];
        const tableBodyTr = [];
        const tableFootReject = [],footReject = {};
        const tableFootSpec = [],footSpec = {};
        dataSource && dataSource.forEach(item => {
            const {ut,lt,us,ls,ur,lr,key} = item || {};
            const tdList = [];
            columns && columns.forEach((column,index) => {
                const {dataIndex,width} = column || {};
                let value = item[dataIndex];
                let tdClassName;
                switch (dataIndex){
                    case 'reject':
                        tdClassName = 'v-td-bg-red';
                        break;
                    case 'spec':
                        tdClassName = 'v-td-bg-yellow';
                        break;
                    case 'maximal':
                        value = value && value > 0 ? `+${value}` : value;
                        break;
                    case 'minimal':
                        value = value && value > 0 ? `+${value}` : value;
                        break;
                    case 'average':
                        value = value && value > 0 ? `+${value}` : value;
                        break;
                    case 'sixSigma':
                        value = value && value > 0 ? `+${value}` : value;
                        break;
                }
                if(dataIndex.indexOf('cycle_') > -1){
                    !footReject[dataIndex] && (footReject[dataIndex] = 0);
                    !footSpec[dataIndex] && (footSpec[dataIndex] = 0);
                    if((ut || ut === 0) && (lt || lt === 0) && value <= ut && value >= lt){
                        tdClassName = 'v-td-bg-green';
                    }else if(((ut || ut === 0) && (us || us === 0) && value > ut && value <= us) ||
                        ((lt || lt === 0) && (ls || ls === 0) && value < lt && value >= ls)){
                        tdClassName = 'v-td-bg-yellow';
                        footSpec[dataIndex] = footSpec[dataIndex] + 1
                    }else if((((us || us === 0) && (ur || ur === 0) && value > us && value <= ur) ||
                        ((ls || ls === 0) && (lr || lr === 0) && value < ls && value >= lr))){
                        footReject[dataIndex] = footReject[dataIndex] + 1;
                        tdClassName = 'v-td-bg-red';
                    }else if((((ur || ur === 0) && value > ur) || ((lr || lr === 0) && value < lr))){
                        footReject[dataIndex] = footReject[dataIndex] + 1;
                        tdClassName = 'v-td-bg-red';
                    }
                    value = value && value > 0 ? `+${value}` : value;
                }
                tdList.push(<td key={'value'+index} className={tdClassName}><div className="v-table-font-size">{value}</div></td>);
            });
            tableBodyTr.push(<tr key={key}>{tdList}</tr>);
        });
        columns && columns.forEach((column,index) => {
            const {title,dataIndex,width} = column || {};
            if(index < 11){
                tableHeadTitleTd.push(<td key={'title'+index}><div style={{width:width}} className="v-table-font-size v-font-weight">{title}</div></td>);
            }else{
                tableHeadTd.push(<td rowSpan={5} key={'td'+index}>
                    <div style={{width:width}} className="v-sample-code-rotate-show v-table-font-size v-font-weight">{title}</div>
                </td>);
                tableFootReject.push(<td key={'reject'+index} className="v-td-bg-red"><div className="v-table-font-size">{footReject[dataIndex]}</div></td>);
                tableFootSpec.push(<td key={'spec'+index} className="v-td-bg-yellow"><div className="v-table-font-size">{footSpec[dataIndex]}</div></td>);
            }
        });
        return(
            <div className="v-table-wrapper v-background-color-white">
                <table className='v-product-quality-table'>
                    {
                        tableHeadTitleTd.length ?
                            <thead className="v-product-quality-table-thead v-table-border-bottom">
                            <tr>
                                <td colSpan={11} rowSpan={4}/>
                                {tableHeadTd}
                            </tr>
                            <tr/>
                            <tr/>
                            <tr/>
                            <tr>
                                {tableHeadTitleTd}
                            </tr>
                            </thead> : []
                    }
                    <tbody className="v-product-quality-table-tbody v-table-border-bottom">
                        {tableBodyTr}
                    </tbody>
                    {
                        tableFootSpec.length && tableFootReject.length ?
                            <tfoot className="v-product-quality-table-tfoot">
                            <tr>
                                <td colSpan={4}/>
                                <td className="v-td-bg-yellow"><div className="v-table-font-size v-font-weight">B</div></td>
                                <td className="v-td-bg-yellow" colSpan={6}>
                                    <div className="v-table-font-size v-font-weight">
                                        Number between 75% and tol for Each Sample from {dimensionCount} Functions {'>>>>'}
                                    </div>
                                </td>
                                {tableFootSpec}
                            </tr>
                            <tr>
                                <td colSpan={4}/>
                                <td className="v-td-bg-red"><div className="v-table-font-size v-font-weight">C</div></td>
                                <td className="v-td-bg-red" colSpan={6}><div className="v-table-font-size v-font-weight">
                                    Number Out of Tol for Each Sample from {dimensionCount} Functions {'>>>>'}
                                </div></td>
                                {tableFootReject}
                            </tr>
                            </tfoot> : []
                    }
                </table>
            </div>
        )
    }

    shouldComponentUpdate(nextProps,nextState){
        return nextProps.data != this.props.data;
    }

    getDimensionData() {
        const {data} = this.props;
        if(!data){
            return null;
        }
        const {dimensions,cycles,metrics} = data;
        const dataSource = [];
        const {columns,cycleObj} = this.getCycleData(cycles);
        const metricObj = this.getMetricData(metrics,cycleObj);
        dimensions && dimensions.forEach(dimension => {
            let {tolerances,statistic} = dimension;
            let dataSourceItem = {
                key: dimension.id,
                function: dimension.name,
                dir: dimension.category,
                description: dimension.description,
                reject: statistic.amoutOutOfReject || 0,
                spec: statistic.amoutOutOfSpec || 0,
                maximal: statistic.maximal ? parseFloat(statistic.maximal).toFixed(2) : statistic.maximal,
                minimal: statistic.minimal ? parseFloat(statistic.minimal).toFixed(2) : statistic.minimal,
                average: statistic.average ? parseFloat(statistic.average).toFixed(2) : statistic.average,
                sixSigma: statistic.sixSigma ? parseFloat(statistic.sixSigma).toFixed(2) : statistic.sixSigma
            };
            let usValue = null,lsValue = null,urValue = null,lrValue = null,utValue = null,ltValue = null;
            tolerances.forEach(tolerance => {
                const value = tolerance.value ? tolerance.value : '';
                if(tolerance.code == 'SpecUpper'){
                    usValue = value;
                    dataSourceItem.us = value;
                }else if(tolerance.code == 'SpecLower'){
                    lsValue = value;
                    dataSourceItem.ls = value;
                }else if(tolerance.code == 'RejectUpper'){
                    urValue = value;
                    dataSourceItem.ur = value;
                }else if(tolerance.code == 'RejectLower'){
                    lrValue = value;
                    dataSourceItem.lr = value;
                }else if(tolerance.code == 'TrendUpper'){
                    utValue = value;
                    dataSourceItem.ut = value;
                }else if(tolerance.code == 'TrendLower'){
                    ltValue = value;
                    dataSourceItem.lt = value;
                }
            });
            lsValue = lsValue || lsValue === 0 ? (lsValue > 0 ? `+${lsValue}` : lsValue) : '--';
            usValue = usValue || usValue === 0 ? (usValue > 0 ? `+${usValue}` : usValue) : '--';
            dataSourceItem.tol = lsValue + '/' + usValue;
            if(metricObj['dimension_'+ dimension.id]){
                dataSourceItem = Object.assign({},dataSourceItem,metricObj['dimension_'+ dimension.id]);
            }
            dataSource.push(dataSourceItem);
        });
        return {dataSource,columns};
    }

    getCycleData(cycles){
        const {lang} = this.props;
        const cycleObj = {};
        let columns = [{
            title: 'C',
            dataIndex: 'reject',
            width: 15
        },{
            title: 'B',
            dataIndex: 'spec',
            width: 15
        },{
            title: 'Function',
            dataIndex: 'function',
            width: 50
        },{
            title: 'Dir',
            dataIndex: 'dir',
            width: 15
        },{
            title: 'Points',
            dataIndex: 'points',
            width: 80
        },{
            title: 'Tols',
            dataIndex: 'tol',
            width: 60
        },{
            title: 'Description',
            dataIndex: 'description',
            width: 150
        },{
            title: 'Max',
            dataIndex: 'maximal',
            width: 25
        },{
            title: 'Min',
            dataIndex: 'minimal',
            width: 25
        },{
            title: 'Mean',
            dataIndex: 'average',
            width: 25
        },{
            title: '6Sigma',
            dataIndex: 'sixSigma',
            width: 30
        }];
        cycles && cycles.forEach(cycle => {
            let columnsItem = {
                title:  cycle.code || cycle.name,
                dataIndex: `cycle_${cycle.id}`,
                width: 25
            };
            columns.push(columnsItem);
            cycleObj['cycle_'+cycle.id] = true;
        });
        return {columns,cycleObj};
    }

    getMetricData(metrics,cycleObj){
        const metricObj = {};
        metrics && metrics.forEach(metric => {
            let currentDimension = metricObj['dimension_'+metric.dimensionId];
            if(!currentDimension){
                currentDimension = {};
            }
            if(cycleObj['cycle_'+metric.cycleId] && currentDimension){
                currentDimension[`cycle_${metric.cycleId}`] = metric.deviation;
            }
            metricObj['dimension_'+metric.dimensionId] = currentDimension;
        });
        return metricObj;
    }
}

module.exports = ProductQualityTable;