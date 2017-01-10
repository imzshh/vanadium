/**
 * Created by Administrator on 2016-6-29.
 */
import React, {Component, PropTypes} from 'react';
import * as reduxUtility from '../utilities/reduxUtility';
import * as webtopUtility from '../utilities/webtopUtility';
import {Table,Spin} from 'antd';

class SamplesTable extends Component {
    render(){
        let {lang,sampleList,pagination,height,parts,params,appState} = this.props;
        const {partId} = params;
        const isAdmin = webtopUtility.isAdminUser(appState);
        const {permission} = webtopUtility.getPartPermissionsByPartId(parts,partId);
        let hasSampleManagement = false;
        if(isAdmin || (permission && permission["SampleManagement"])){
            hasSampleManagement = true;
        }
        let tableHeight = 500,tableHtmlStyle = '',spinHtmlStyle = 'v-hide-div';
        if(height) {
            tableHeight = height;
        }
        if(!sampleList){
            tableHtmlStyle = 'v-hide-div';
            spinHtmlStyle = 'v-init-loading';
        }
        let columns = [{
            title:lang.measuringTime,
            key:'measuringTime',
            dataIndex:'measuringTime',
            width:'20%'
        },{
            title:lang.sampleCode,
            key:'code',
            dataIndex:'code',
            width:'20%'
        },{
            title:lang.samplesType,
            key:'dataType',
            dataIndex:'dataType',
            width: hasSampleManagement ? '20%' : "30%"
        },{
            title:lang.allMonitoringCount,
            key:'expectedPointsCount',
            dataIndex:'expectedPointsCount',
            width:'15%'
        },{
            title:lang.actualMonitoringPointsCount,
            key:'measuredPointsCount',
            dataIndex:'measuredPointsCount',
            width:'15%'
        }];
        if(hasSampleManagement){
            columns.push({
                title: lang.operation,
                render: (text,data,index) => {
                    return <span>
                    <a onClick={this.handleDelete.bind(this,data,index)}>{lang.delete}</a>
                </span>
                },
                width:'10%'
            });
        }
        let dataType = {
            VectorAutomatic: lang.vectorAutomatic,
            VectorManual: lang.vectorManual,
            HaimaCmm: lang.haimaCmm,
            SaicCmmRtf: lang.saicCmmRtf,
            FawVwChengduDmo: lang.fawVwChengduDmo,
            FawVwChengduGapFlush: lang.fawVwChengduGapFlush,
            FawVwChengduCheckingFixture: lang.fawVwChengduCheckingFixture
        };
        let samples = [];
        if(sampleList && sampleList.length){
            sampleList.forEach((item) => {
                let extraAttributes = item.detail && item.detail.extraAttributes || {};
                let arry = (item.measuredAt || item.startedAt).split('T');
                let timeArray = arry[1].split('.');
                let time = timeArray[0];
                let sampleItem = {
                    key: item.id,
                    id: item.id,
                    measuringTime: arry[0] + ' ' + time,
                    code: item.code,
                    dataType: dataType[item.dataType || extraAttributes.DataFormat],
                    expectedPointsCount: item.expectedPointsCount || extraAttributes.ExpectedDimensionsCount,
                    measuredPointsCount: item.measuredPointsCount || extraAttributes.MeasuredDimensionsCount
                };
                samples.push(sampleItem);
            });
        }
        let tableParams = {
            dataSource: [],
            columns: columns
        };
        if(samples && samples.length){
            const {onSelectRowKey,onPageChange} = this.props;
            tableParams = {
                dataSource: samples,
                pagination: pagination,
                scroll: {x:true,y:tableHeight},
                bodyStyle: {height: tableHeight},
                columns: columns,
                onRowClick: onSelectRowKey,
                onChange: onPageChange
            };
        }
        return(
            <div>
                <div className={tableHtmlStyle}>
                    <Table size='middle' {...tableParams}/>
                </div>
                <div className={spinHtmlStyle}>
                    {lang.pleaseWaitLoadingData} <Spin />
                </div>
            </div>
        )
    }

    handleDelete(data){
        if(this.props.onDelete){
            this.props.onDelete(data.id);
        }
    }
}

export default reduxUtility.connectComponent({
    component: SamplesTable,
    stateProps: [
        'lang',
        'parts',
        'appState'
    ],
    actionProps: []
});