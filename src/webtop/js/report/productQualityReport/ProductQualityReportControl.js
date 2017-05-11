/**
 * Created by benyue.liu on 2017/5/11.
 */
import React, {Component, PropTypes} from 'react';
import * as reduxUtility from '../../utilities/reduxUtility';
import * as objectUtility from '../../utilities/objectUtility';
import * as metricSetApi from '../../apis/metricSetApi';
import LoadingControl from '../LoadingControl';
import {Table} from 'antd';

class ProductQualityReportControl extends Component {

    constructor(props){
        super(props);
        this.state = {
            isLoading: false
        };
    }

    render(){
        const {component, zIndex,componentState} = this.props;
        const {isLoading} = this.state;
        const {top,left,width,height} = objectUtility.integratedReportComponentData(component);
        let defaultStyle = {position: 'absolute',top,left,width,height};
        if (zIndex) {
            defaultStyle = Object.assign(defaultStyle, {zIndex: zIndex});
        }
        const className = componentState == 'view' ? 'v-report-component' : 'v-report-component v-cursor-move';
        const chartClassName = isLoading ? 'v-hide-div' : 'v-report-chart';
        const {columns,dataSource} = this.setProductQualityReport();
        return (
            <div className={className} style={defaultStyle}
                 onMouseDown={this.handleSelectCurrentComponent.bind(this)}>
                <LoadingControl isLoading={isLoading}/>
                <Table columns={columns} dataSource={dataSource} bordered={true} size="middle" className={chartClassName}/>
            </div>
        )
    }

    componentDidMount() {
        this.isMountedFlag = true;
        this.getProductQualityReportData();
    }

    componentDidUpdate(nextProps,nextState) {
        const isUpdateData = this.props.component != nextProps.component;
        if(isUpdateData){
            this.getProductQualityReportData();
        }
    }

    componentWillUnmount(){
        this.isMountedFlag = false;
    }

    handleSelectCurrentComponent() {
        const {onSet,component,index} = this.props;
        onSet && onSet(component,index);
    }

    setProductQualityReport() {
        const {lang} = this.props;
        const {metricSet,isLoading} = this.state;
        if(isLoading){
            return false;
        }
        const columns = [{
            title: 'Other',
            children: [{
                title: 'C',
                dataIndex: 'c',
                key: 'c',
                width: 20
            },{
                title: 'B',
                dataIndex: 'b',
                key: 'b',
                width: 20,
            },{
                title: 'Function',
                dataIndex: 'function',
                key: 'function',
                width: 100,
            },{
                title: 'Dir',
                dataIndex: 'dir',
                key: 'dir',
                width: 50,
            },{
                title: 'Points',
                dataIndex: 'points',
                key: 'points',
                width: 120,
            },{
                title: 'Tols',
                dataIndex: 'tols',
                key: 'tols',
                width: 120,
            },{
                title: 'Description',
                dataIndex: 'description',
                key: 'description',
                width: 200,
            },{
                title: 'Max',
                dataIndex: 'max',
                key: 'max',
                width: 80,
            },{
                title: 'Min',
                dataIndex: 'min',
                key: 'min',
                width: 80,
            },{
                title: 'Mean',
                dataIndex: 'mean',
                key: 'mean',
                width: 80,
            },{
                title: '6Sigma',
                dataIndex: 'sixSigma',
                key: 'sixSigma',
                width: 80,
            }],
        },{
            title: 'SOP',
            dataIndex: 'SOP-764532',
            key: 'SOP-764532',
            width: 60,
        }];
        const dataSource = [];
        return {columns,dataSource};
    }

    getProductQualityReportData() {
        const options = this.setRequestArgs();
        if(!options){
            return null;
        }
        this.setState({
            isLoading : true
        },() => {
            metricSetApi.getMetricSet(options).then(({request,body}) => {
                if(this.isMountedFlag){
                    this.setState({
                        metricSet: body.metricSet,
                        isLoading : false
                    });
                }
            }).catch(err => {
                if(this.isMountedFlag){
                    this.props.setError(err);
                    this.setState({
                        isLoading : false
                    });
                }
            });
        });
    }

    setRequestArgs() {
        const {partId,dimensionIds,timeFrom,timeTo,codes,limit} = objectUtility.integratedReportComponentData(this.props.component);
        let options = null;
        if (dimensionIds && dimensionIds.length) {
            options = {
                includeDimensionStatistic: true,
                dimensionIds: dimensionIds,
                timeFrom: timeFrom,
                timeTo: timeTo,
                limit: limit,
                codes: codes
            };
        }else{
            this.setState({
                metricSet: null,
            });
        }
        return options;
    }
}

export default reduxUtility.connectComponent({
    component: ProductQualityReportControl,
    stateProps: [
        'lang'
    ],
    actionProps: [
        'setError'
    ]
});