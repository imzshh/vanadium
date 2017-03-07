/**
 * Created by Administrator on 2016-7-13.
 */
import React, {Component, PropTypes} from 'react';
import * as reduxUtility from '../utilities/reduxUtility';
import {Button,Table,Card,InputNumber,Modal,Spin,message} from 'antd';
import {listComparisonOfActivities,listDimensionMetricSet} from '../apis/activityApi';

import ComparisonOfActivityChart from '../components/ComparisonOfActivityChart';
import ActivityModal from '../components/ActivityModal';

class ComparisonOfActivityModal extends Component {

    constructor(props){
        super(props);
        this.state = {
            samples: 50,
            dimensionId: '',
            activity: null,
            activityVisible: false,
            comparisons: null,
            chartsData: []
        };
    }

    render() {
        const {lang,visible} = this.props;
        const {samples,comparisons,chartsData,activityVisible,activity} = this.state;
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
        let tableStyle = 'v-hide-div',spinStyle = 'v-init-loading';
        if(comparisons){
            tableStyle = '';
            spinStyle = 'v-hide-div';
        }
        let tableParams = {
            columns: columns,
            dataSource: []
        };
        const xLength = columns.length*120;
        if(dataSource && dataSource.length){
            tableParams = {
                columns: columns,
                dataSource: dataSource,
                scroll: {x: xLength,y: 400},
                bodyStyle: {height:400},
                pagination: pagination
            };
        }
        return (
            <Modal maskClosable={false} footer={[]} onCancel={this.handleCancelModal.bind(this)} visible={visible} width={800}>
                <ul className='v-activity-ul'>
                    <li>{lang.samplesCount}:</li>
                    <li><InputNumber value={samples} style={{margin:'0 3px'}} onChange={this.handleSamplesChange.bind(this)}></InputNumber></li>
                    <li><Button type='primary' onClick={this.handleQueryClick.bind(this)}>{lang.query}</Button></li>
                </ul>
                <Card>
                    <ComparisonOfActivityChart data={chartsData} animation={false} chartType='bar' onClick={this.handleChartClick.bind(this)}/>
                    <ActivityModal visible={activityVisible} data={activity} onIsShowModal={this.handleIsShowActivityModal.bind(this)}/>
                </Card>
                <div className={spinStyle} style={{height: '400px'}}>
                    {lang.pleaseWaitLoadingData} <Spin />
                </div>
                <div className={tableStyle}>
                    <Table {...tableParams} onRowClick={this.handleGetTableRowData.bind(this)} rowClassName={this.settingRowStyle.bind(this)} size="middle"/>
                </div>
            </Modal>
        )
    }

    componentDidMount(){
        this.isMountedFlag = true;
    }

    componentWillUpdate(nextProps,nextState){
        let isUpdateTable = (nextProps.visible == true && nextProps.visible != this.props.visible) ||
            nextState.samples != this.state.samples;
        if(isUpdateTable){
            this.getPointsData(nextProps);
        }
        if(nextState.dimensionId != this.state.dimensionId || isUpdateTable){
            this.getDimensionMetricSetData(nextState);
        }
    }

    componentWillUnmount(){
        this.isMountedFlag = false;
    }

    handleIsShowActivityModal(visible){
        this.setState({
            activityVisible: visible
        });
    }

    handleChartClick(data){
        this.setState({
            activityVisible: data.visible,
            activity: data.activity
        });
    }

    settingRowStyle(value){
        const {dimensionId} = this.state;
        let className = '';
        if(dimensionId == value.key){
            className = 'v-table-tr';
        }
        return className;
    }

    getPointsData(nowProps){
        const {activity,partId,regionId,lang} = nowProps;
        const {samples} = this.state;
        if(!activity || !activity.id){
            message.error(lang.noSelectedActivity);
            return;
        }
        const options = {
            backtracking: samples,
            activityId: activity.id
        };
        if(regionId){
            options.regionId = regionId;
        }else if(!regionId && partId){
            options.modelId = partId;
        }else{
            message.error(lang.noSelectedPart);
            return;
        }
        listComparisonOfActivities(options).then(({request,body}) => {
            if(this.isMountedFlag){
                this.setState({
                    comparisons: body.comparisons,
                    dimensionId: (body.comparisons)[0].dimension.id
                });
            }
        }).catch(err => {
            if(this.isMountedFlag) {
                this.props.setError(err);
            }
        });
    }

    handleQueryClick(){
        this.getPointsData(this.props);
    }

    handleGetTableRowData(data){
        this.setState({
            dimensionId: data.key
        });
    }

    getDimensionMetricSetData(nowState){
        const {activity} = this.props;
        const {samples,dimensionId} = nowState;
        if(!dimensionId){
            return;
        }
        let options = {
            activityId: activity.id,
            dimensionId: dimensionId,
            Backtracking: samples
        };
        listDimensionMetricSet(options).then(({request,body}) => {
            if(this.isMountedFlag){
                this.setState({
                    chartsData: body
                });
            }
        }).catch(err => {
            if(this.isMountedFlag) {
                this.props.setError(err);
            }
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
                    pointName: dimension.name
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

    handleSamplesChange(value){
        this.setState({
            samples: value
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