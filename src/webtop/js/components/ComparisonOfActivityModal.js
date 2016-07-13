/**
 * Created by Administrator on 2016-7-13.
 */
import React, {Component, PropTypes} from 'react';
import * as reduxUtility from '../utilities/reduxUtility';
import {Button,Table,InputNumber,Modal,message} from 'antd';
import {listComparisonOfActivities} from '../apis/activityManagementApi';

import ComparisonOfActivityChart from '../components/ComparisonOfActivityChart';

class ComparisonOfActivityModal extends Component {

    constructor(props){
        super(props);
        this.state = {
            samples: 50,
            comparisons: null
        }
    }

    render() {
        const {lang,visible} = this.props;
        const {samples,comparisons} = this.state;
        const before =  '(' + lang.before + ')';
        const after =  '(' + lang.after + ')';
        const columns = [{
            title: lang.pointName,
            dataIndex: 'pointName',
            width: 120
        },{
            title: lang.validSamplesCount + before,
            dataIndex: 'amountBefore',
            width: 120
        },{
            title: lang.validSamplesCount + after,
            dataIndex: 'amountAfter',
            width: 120
        },{
            title: lang.average + before,
            dataIndex: 'averageBefore',
            width: 120
        },{
            title: lang.average + after,
            dataIndex: 'averageAfter',
            width: 120
        },{
            title: lang.average + lang.diff,
            dataIndex: 'averageDiff',
            width: 120
        },{
            title: 'σ' + before,
            dataIndex: 'sigmaBefore',
            width: 120
        },{
            title: 'σ' + after,
            dataIndex: 'sigmaAfter',
            width: 120
        },{
            title: 'σ' + lang.diff,
            dataIndex: 'sigmaDiff',
            width: 120
        },{
            title: '6σ' + before,
            dataIndex: 'sixSigmaBefore',
            width: 120
        },{
            title: '6σ' + after,
            dataIndex: 'sixSigmaAfter',
            width: 120
        },{
            title: '6σ' + lang.diff,
            dataIndex: 'sixSigmaDiff',
            width: 120
        },{
            title: 'CP' + before,
            dataIndex: 'cpBefore',
            width: 120
        },{
            title: 'CP' + after,
            dataIndex: 'cpAfter',
            width: 120
        },{
            title: 'CP' + lang.diff,
            dataIndex: 'cpDiff',
            width: 120
        },{
            title: 'CPK' + before,
            dataIndex: 'cpkBefore',
            width: 120
        },{
            title: 'CPK' + after,
            dataIndex: 'cpkAfter',
            width: 120
        },{
            title: 'CPK' + lang.diff,
            dataIndex: 'cpkDiff',
            width: 120
        },{
            title: 'PP' + before,
            dataIndex: 'ppBefore',
            width: 120
        },{
            title: 'PP' + after,
            dataIndex: 'ppAfter',
            width: 120
        },{
            title: 'PP' + lang.diff,
            dataIndex: 'ppDiff',
            width: 120
        },{
            title: 'PPK' + before,
            dataIndex: 'ppkBefore',
            width: 120
        },{
            title: 'PPK' + after,
            dataIndex: 'ppkAfter',
            width: 120
        },{
            title: 'PPK' + lang.diff,
            dataIndex: 'ppkDiff',
            width: 120
        },{
            title: lang.minimal + before,
            dataIndex: 'minimalBefore',
            width: 120
        },{
            title: lang.minimal + after,
            dataIndex: 'minimalAfter',
            width: 120
        },{
            title: lang.minimal + lang.diff,
            dataIndex: 'minimalDiff',
            width: 120
        },{
            title: lang.maximal + before,
            dataIndex: 'maximalBefore',
            width: 120
        },{
            title: lang.maximal + after,
            dataIndex: 'maximalAfter',
            width: 120
        },{
            title: lang.maximal + lang.diff,
            dataIndex: 'maximalDiff',
            width: 120
        },{
            title: lang.range + before,
            dataIndex: 'rangeBefore',
            width: 120
        },{
            title: lang.range + after,
            dataIndex: 'rangeAfter',
            width: 120
        },{
            title: lang.range + lang.diff,
            dataIndex: 'rangeDiff',
            width: 120
        },{
            title: lang.percentageOfPass + before,
            dataIndex: 'percentageInSpecBefore',
            width: 120
        },{
            title: lang.percentageOfPass + after,
            dataIndex: 'percentageInSpecAfter',
            width: 120
        },{
            title: lang.percentageOfPass + lang.diff,
            dataIndex: 'percentageInSpecDiff',
            width: 120
        }];

        const dataSource = this.getDataSource(comparisons);

        const pagination = {
            pageSize: 50,
            total: dataSource.length
        };

        return (
            <Modal footer={[]} onCancel={this.handleCancelModal.bind(this)} visible={visible} width='700'>
                <ul className='v-show-ul'>
                    <li>{lang.samplesCount}:</li>
                    <li><InputNumber value={samples} style={{margin:'0 3px'}} onChang={this.handleSamplesChange.bind(this)}></InputNumber></li>
                    <li><Button type='primary' onClick={this.handleQueryClick.bind(this)}>{lang.query}</Button></li>
                </ul>
                <ComparisonOfActivityChart data={comparisons}></ComparisonOfActivityChart>
                <Table columns={columns} dataSource={dataSource} scroll={{x: 200,y: 200}} bodyStyle={{height:400}} pagination={pagination}></Table>
            </Modal>
        )
    }

    handleQueryClick(){
        const {activity,partId,regionId,lang} = this.props;
        const {samples} = this.state;
        if(!activity || !activity.id){
            message.error(lang.noSelectedActivity);
            return;
        }
        const options = {
            backtracking: samples,
            activityId: activity.id
        };
        if(regionId && !isNaN(parseInt(regionId))){
            options.regionId = regionId;
        }else if(!regionId && partId && !isNaN(parseInt(partId))){
            options.modelId = partId;
        }else{
            message.error(lang.noSelectedPart);
            return;
        }
        listComparisonOfActivities(options).then(({request,body}) => {
            this.setState({
                comparisons: body.comparisons
            });
        }).catch(err => {
            this.props.setError(err);
        });
    }

    getDataSource(data){
        let dataSource = [];
        const list = ['amount','average','sigma','sixSigma','cp','cpk','pp','ppk','minimal','maximal','range','percentageInSpec'];
        if(data){
            data.forEach(item => {
                let dimension = item.dimension;
                let comparison = item.comparison;
                let obj = {
                    key: dimension.id,
                    pointName: dimension.fullName
                };
                list.forEach(val => {
                    if(val == 'amount'){
                        obj[val + 'Before'] = comparison.before[val] ? parseFloat(comparison.before[val]).toFixed(2) : '';
                        obj[val + 'After'] = comparison.after[val] ? parseFloat(comparison.after[val]).toFixed(2) : '';
                    }else{
                        obj[val + 'Before'] = comparison.before[val] ? parseFloat(comparison.before[val]).toFixed(2) : '';
                        obj[val + 'After'] = comparison.after[val] ? parseFloat(comparison.after[val]).toFixed(2) : '';
                        obj[val + 'Diff'] = comparison.diff[val] ? parseFloat(comparison.diff[val]).toFixed(2) : '';
                    }
                });
                dataSource.push(obj);
            });
        }
        return dataSource;
    }

    handleSamplesChange(e){
        this.setState({
            samples: e.target.value
        });
    }

    handleCancelModal(){
        if(this.props.onIsShowModal){
            this.props.onIsShowModal(false);
        }
    }
}

export default reduxUtility.connectComponent({
    component: ComparisonOfActivityModal,
    stateProps: [
        'lang'
    ],
    actionProps: [
        'setError'
    ]
});