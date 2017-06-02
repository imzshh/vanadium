/**
 * Created by benyue.liu on 2017/3/16.
 */
import React, {Component, PropTypes} from 'react';
import * as reduxUtility from '../utilities/reduxUtility';
import DateTime from '../utilities/DateTime';
import {Button,Spin,Card,Form,message,Table,Dropdown,Icon,Popover} from 'antd';
import AbandonDimensionBox from '../components/AbandonDimensionBox';
import {abandonDimension} from '../apis/metricSetApi';

class DataGridTable extends Component {

    constructor(props){
        super(props);
        this.isAbandonedOrEnabledFinishFlag = true;
    }

    render(){
        const {lang,cycles,dimensions,metrics,dimensionIds} = this.props;
        let tableStyle = {
            height: 'calc(100vh - 270px)',
            minHeight: 300
        };
        let columns = [];
        if(cycles&&cycles.length){
            columns = [{
                title: <div className="v-data-grid-thead-td">{lang.monitoring}</div>,
                key:'name',
                dataIndex:'name',
                render: (item,data,index) => {
                    return <span className="v-data-grid-tbody-td">{data.name}</span>
                },
                width: 120
            }];
            cycles.forEach(item => {
                let date = item.startedAt ? DateTime.parse(item.startedAt).toString() : '';
                const titleHtml = <div className="v-data-grid-thead-td">
                    <span>{item.code}</span><br/>
                    <span>{date}</span>
                </div>;
                const obj = {
                    title:titleHtml,
                    key:item.id,
                    dataIndex:'cycles_'+ item.id,
                    render: (key,data,index) => {
                        const spanData = {
                            cycleId: item.id,
                            dimensionId: data.id,
                            dimensionFlag: data['flag_'+item.id+'_'+data.id]
                        };
                        const value = data['cycles_'+ item.id];
                        if(!value && value !== 0){
                            return <span className="v-data-grid-tbody-td">
                                {value}
                            </span>;
                        }
                        return <AbandonDimensionBox value={value} itemData={spanData}
                                                    onClick={this.handleAbandonOrEnabledDimensionClick.bind(this)}/>;
                    },
                    width: 140
                };
                columns.push(obj);
            });
        }
        let dataSource = [];
        if(dimensions){
            const metricObj = {};
            metrics.forEach(item => {
                let currentDimension = metricObj['dimension_'+item.dimensionId];
                if(!currentDimension){
                    currentDimension = {};
                }
                currentDimension['cycles_' + item.cycleId] = '';
                currentDimension['flag_' + item.cycleId + '_'+item.dimensionId] = item.flag;
                if(item.deviation){
                    currentDimension['cycles_' + item.cycleId] = item.deviation
                }
                metricObj['dimension_'+item.dimensionId] = currentDimension;
            });
            dimensions.forEach(menu => {
                if(!menu.key){
                    menu.key = menu.id;
                }
                if(dimensionIds && dimensionIds.length && dimensionIds.indexOf(menu.id + '') == -1){
                    return;
                }
                if(metricObj['dimension_'+menu.key]){
                    menu = Object.assign({},menu,metricObj['dimension_'+menu.key]);
                }
                dataSource.push(menu);
            });
        }
        let pagination = {
            pageSize: 50,
            total: dataSource.length
        };
        let dataGridTableHtmlStyle = 'v-table-td v-correlation-table-tr',spinHtmlStyle = 'v-hide-div';
        if(!dimensions){
            dataGridTableHtmlStyle = 'v-hide-div';
            spinHtmlStyle = 'v-init-loading';
        }
        const xValue = columns.length > 1 ? 120 + 140*(columns.length - 1) : 120;
        let tableParams = {
            columns: columns,
            dataSource: []
        };
        if(dataSource && dataSource.length){
            tableParams = {
                columns: columns,
                dataSource: dataSource,
                scroll: {x:xValue,y:tableStyle.height},
                bodyStyle: tableStyle,
                pagination: pagination
            };
        }
        return (
            <div>
                <div className={dataGridTableHtmlStyle}>
                    <Table {...tableParams} size='middle'/>
                </div>
                <div className={spinHtmlStyle}>
                    {lang.pleaseWaitLoadingData} <Spin />
                </div>
            </div>
        )
    }

    shouldComponentUpdate(nextProps){
        const {cycles,dimensions,metrics,dimensionIds} = this.props;
        return cycles != nextProps.cycles || dimensions != nextProps.dimensions ||
            metrics != nextProps.metrics || dimensionIds != nextProps.dimensionIds;
    }

    handleAbandonOrEnabledDimensionClick(data){
        if(!this.isAbandonedOrEnabledFinishFlag){
            return;
        }
        const {dimensionFlag} = data || {};
        const {setError,params,onChange} = this.props;
        const options = {
            cycleId: data.cycleId,
            dimensionId: data.dimensionId,
            flag: dimensionFlag
        };
        this.isAbandonedOrEnabledFinishFlag = false;
        abandonDimension(options).then(() => {

        }).then(() => {
            this.isAbandonedOrEnabledFinishFlag = true;
            const {partId} = params || {};
            onChange && onChange(partId);
        }).catch(err => {
            this.isAbandonedOrEnabledFinishFlag = true;
            if(this.isMountedFlag){
                setError && setError(err);
            }
        });
    }
}

export default reduxUtility.connectComponent({
    component: DataGridTable,
    stateProps: [
        'lang',
        'appState'
    ],
    actionProps: [
        'setError'
    ]
});