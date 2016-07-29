/**
 * Created by Administrator on 2016-6-29.
 */
import React, {Component, PropTypes} from 'react';
import * as reduxUtility from '../utilities/reduxUtility';
import {Table,Spin} from 'antd';

class SamplesTable extends Component {
    render(){
        let {lang,sampleList,pagination} = this.props;
        if(!sampleList){
            return (
                <div className='v-init-loading'>
                    请稍后，数据正在加载中 <Spin />
                </div>
            )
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
            width:'20%'
        },{
            title:lang.allMonitoringCount,
            key:'expectedPointsCount',
            dataIndex:'expectedPointsCount',
            width:'20%'
        },{
            title:lang.actualMonitoringPointsCount,
            key:'measuredPointsCount',
            dataIndex:'measuredPointsCount',
            width:'20%'
        }];
        let dataType = {
            VectorAutomatic: lang.vectorAutomatic,
            VectorManual: lang.vectorManual,
            HaimaCmm: lang.haimaCmm,
            SaicCmmRtf: lang.saicCmmRtf,
            FawVwChengduDmo: lang.fawVwChengduDmo,
            FawVwChengduGapFlush: lang.fawVwChengduGapFlush,
            FawVwChengduCheckingFixture: lang.fawVwChengduCheckingFixture
        };
        sampleList.forEach((item) => {
            let arry = item.measuredAt.split('T');
            let timeArray = arry[1].split('.');
            let time = timeArray[0];
            item.measuringTime = arry[0] + ' ' + time;
            item.key = item.id;
            item.dataType = dataType[item.dataType];
        });

        return(
            <Table dataSource={sampleList} pagination={pagination} onRowClick={this.props.onSelectRowKey} onChange={this.props.onPageChange} bodyStyle={{height:700}}
                   scroll={{x:true,y:200}}  size='middle' columns={columns}/>
        )
    }


}

module.exports = SamplesTable;