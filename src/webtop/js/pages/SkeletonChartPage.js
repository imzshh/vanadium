/**
 * Created by benyue.liu on 2016/10/14.
 */
import React, {Component, PropTypes} from 'react';
import * as reduxUtility from '../utilities/reduxUtility';
import * as webtop from '../utilities/webtopUtility';
import {Modal,Table,Input,Button,Menu,Card,message} from 'antd';
import * as reportApi from '../apis/reportApi';
const confirm = Modal.confirm;
import SkeletonChartSetModal from '../components/SkeletonChartSetModal';
import SkeletonChartViewAndEditBox from '../components/SkeletonChartViewAndEditBox';

class SkeletonChartPage extends Component {

    constructor(props){
        super(props);
        this.state = {
            reports: null,
            skeletonChartData: null,
            skeletonChartSetModalVisible: false,
            searchValue: '',
            reportId: ''
        };
    }

    render(){
        const {lang,params} = this.props;
        const {reports,reportId,searchValue,skeletonChartSetModalVisible,skeletonChartData} = this.state;
        const loopMenu = data => data.map((item) => {
            return <Menu.Item key={item.id}>{item.name}</Menu.Item>;
        });
        let skeletonList = [];
        if(reports && reports.length){
            skeletonList = reports;
        }

        return (
            <div className='v-page-content'>
                <div className='v-pointchart-left-nav'>
                    <div className="v-pointChart-btn">
                        <div className="v-toolbar" style={{margin: '0 12px'}}>
                            <Button onClick={this.handleNewAddSkeletonChartClick.bind(this)}>{lang.newAdd}</Button>
                            <Button onClick={this.handleEditCurrentSkeletonChart.bind(this)}>{lang.edit}</Button>
                            <Button onClick={this.handleDeleteCurrentSkeletonChart.bind(this)}>{lang.delete}</Button>
                            <SkeletonChartSetModal data={skeletonChartData} visible={skeletonChartSetModalVisible} params={params}
                                                   onSure={this.handleSureSkeletonChartSet.bind(this)} onShowModal={this.handleShowOrHideSkeletonChartSetModal.bind(this)}/>
                        </div>
                    </div>
                    <div className="v-pointChart-search-input">
                        <Input id="largeInput" size="large" placeholder={lang.query} value={searchValue}
                               onChange={this.handleSearchChanged.bind(this)}/>
                    </div>
                    <div className="v-pointChart-point-list">
                        <Menu selectedKeys={[reportId + '']} onClick={this.handleSelectMenuItem.bind(this)}>
                            {loopMenu(skeletonList)}
                        </Menu>
                    </div>
                </div>
                <SkeletonChartViewAndEditBox data={skeletonChartData} onChange={this.saveSkeletonChartSetData.bind(this)}/>
            </div>
        )
    }

    componentDidMount(){
        this.isMountedFlag = true;
        this.getSkeletonChartReportsList();
    }

    componentWillReceiveProps(nextProps){
        const {partId} = nextProps.params;
        if(partId != this.props.params.partId){
            this.getSkeletonChartReportsList();
        }
    }

    componentWillUnmount(){
        this.isMountedFlag = false;
    }

    handleSureSkeletonChartSet(options){
        if(options.id){
            this.updateCurrentSkeletonChart(options);
        }else{
            this.createSkeletonChart(options);
        }
    }

    handleNewAddSkeletonChartClick(){
        this.setState({
            skeletonChartData: null,
            skeletonChartSetModalVisible: true
        });
    }

    handleEditCurrentSkeletonChart(){
        this.setState({
            skeletonChartSetModalVisible: true
        });
    }

    handleDeleteCurrentSkeletonChart(){
        // const {reportId} = this.props.params;
        const {reportId} = this.state;
        const {lang} = this.props;
        if(!reportId){
            message.error(lang.noSelectedSkeleton);
            return;
        }
        confirm({
            title: lang.sureDeleteCurrentSkeletonChart,
            onOk:() => {
                this.deleteCurrentSkeletonChart();
            },
            onCancel:() => {}
        });
    }

    handleShowOrHideSkeletonChartSetModal(visible){
        this.setState({
            skeletonChartSetModalVisible: visible
        });
    }

    handleSearchChanged(e){
        this.setState({
            searchValue: e.target.value
        });
    }

    handleSelectMenuItem(item){
        this.setState({
            reportId: item.key
        },() => {
            this.getSkeletonChartData(item.key);
        });
    }

    saveSkeletonChartSetData(data){
        const {reportId} = this.state;
        if(reportId){
            this.updateCurrentSkeletonChart(data);
        }else{
            this.createSkeletonChart(data);
        }
    }

    getSkeletonChartReportsList(){
        const {partId} = this.props.params;
        if(!partId){
            return;
        }
        const options = {
            targetType: 'part',
            targetId: partId,
            category: 'SkeletonChartReport'
        };
        reportApi.listReports(options).then(({request,body}) => {
            if(this.isMountedFlag){
                this.setState({
                    reports: body.reports
                });
            }
        }).catch(err => {
            this.props.setError(err);
        });
    }

    getSkeletonChartData(reportId){
        if(!reportId){
            return;
        }
        reportApi.getReportById(reportId).then(({request,body}) => {
            if(this.isMountedFlag){
                this.setState({
                    skeletonChartData: body.report
                });
            }
        }).catch(err => {
            this.props.setError(err);
        });
    }

    createSkeletonChart(skeletonChartData){
        const {lang} = this.props;
        if(!skeletonChartData){
            return;
        }
        const options = {
            report: skeletonChartData
        };
        reportApi.createReport(options).then(({request,body}) => {
            if(this.isMountedFlag){
                message.success(lang.addSuccessfully);
            }
        }).then(() => {
            this.getSkeletonChartReportsList();
        }).catch(err => {
            this.props.setError(err);
        });
    }

    updateCurrentSkeletonChart(skeletonChartData){
        const {lang} = this.props;
        const {reportId} = this.state;
        if(!skeletonChartData){
            return;
        }
        const options = {
            reportId: reportId,
            report: skeletonChartData
        };
        reportApi.createReport(options).then(({request,body}) => {
            if(this.isMountedFlag){
                message.success(lang.editSuccessfully);
            }
        }).catch(err => {
            this.props.setError(err);
        });
    }

    deleteCurrentSkeletonChart(){
        const {lang} = this.props;
        const {reportId} = this.state;
        if(!reportId){
            return;
        }
        reportApi.deleteReportById(reportId).then(({request,body}) => {
            if(this.isMountedFlag){
                message.success(lang.deletedSuccessfully);
            }
        }).then(() => {
            this.getSkeletonChartReportsList();
        }).catch(err => {
            this.props.setError(err);
        });
    }
}

export default reduxUtility.connectComponent({
    component: SkeletonChartPage,
    stateProps: [
        'lang'
    ],
    actionProps: [
        'setError'
    ]
});
