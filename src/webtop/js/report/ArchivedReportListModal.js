/**
 * Created by benyue.liu on 2017/7/10.
 */
import React, {Component} from 'react';
import * as reduxUtility from '../utilities/reduxUtility';
import DateTime from '../utilities/DateTime';
import * as reportArchivesApi from '../apis/reportArchivesApi';
import DefaultContentPromptControl from './DefaultContentPromptControl';
import LoadingControl from './LoadingControl';
import {Link} from 'react-router';
import {Modal, Table} from 'antd';

class ArchivedReportListModal extends Component {

    constructor(props){
        super(props);
        this.state = {
            reportArchives: null,
            pageNum: 1,
            pageSize: 50,
            totalCount: 0,
            isLoading: false
        }
    }

    render(){
        const {lang, visible, targetType, onOpen} = this.props;
        const {pageNum, totalCount, pageSize, isLoading, reportArchives} = this.state;

        const pagination = {
            current: pageNum,
            pageSize: pageSize,
            total: totalCount,
            onChange: this.handlePageNumChange.bind(this)
        };

        const columns = [{
            dataIndex: 'name',
            render: (text,item) => {
                const url = `/widgets/reportArchives/${item.key}`;
                const attributes = {
                    className: "v-report-archives-link"
                };
                if(onOpen){
                    attributes.onClick = (e) => this.handleSwitchArchivePage(e,url);
                }
                return <div {...attributes}>
                    <span className="v-float-right">{item.createdAt}</span>
                    <Link to={url} target={targetType || '_blank'}>{text}</Link>
                    {
                        // Unconfirmd
                        (item.state == 2) ? <a onClick={this.handleReportArchiveApproveClick.bind(this, item.key)}>{lang.confirmToArchive}</a> : null
                    }
                </div>;
            }
        }];
        const dataSource = [];
        reportArchives && reportArchives.forEach(item => {
            const createdAt = item.createdAt && DateTime.parse(item.createdAt).toString();
            dataSource.push({
                key: item.id,
                name: item.name,
                state: item.state,
                createdAt: createdAt
            });
        });
        pagination.total = dataSource.length;

        let isShowPrompt = false;
        if(!isLoading && !pagination.total){
            isShowPrompt = true;
        }

        return (
            <Modal visible={visible} title={lang.archivedReport} footer={false}
                   onCancel={this.handleCancelArchivedReportListModal.bind(this)}>
                <div className="v-report-archives-list">
                    <LoadingControl isLoading={isLoading}/>
                    <DefaultContentPromptControl isShow={isShowPrompt} title={lang.noData}/>
                    {
                        !isShowPrompt && <Table size="small" dataSource={dataSource} columns={columns} pagination={pagination} scroll={{y: 260}}
                                                showHeader={false} bodyStyle={{minHeight: 260}}/>
                    }
                </div>
            </Modal>
        )
    }

    componentDidMount(){
        this.isMountedFlag = true;
        this.reportArchiveListRequest(1);
    }

    componentDidUpdate(nextProps,nextState){
        const {reportId,visible} = this.props;
        if(reportId != nextProps.reportId && visible){
            this.reportArchiveListRequest(1);
        }
    }

    componentWillUnmount(){
        this.isMountedFlag = false;
    }

    handleSwitchArchivePage(e,url){
        e = e || window.event;
        e.preventDefault();
        const {onOpen} = this.props;
        onOpen && onOpen(url);
    }

    handleCancelArchivedReportListModal(){
        const {onCancel} = this.props;
        onCancel && onCancel();
    }

    handlePageNumChange(page,pageSize){
        this.reportArchiveListRequest(page);
    }

    reportArchiveListRequest(pageNum){
        const {setError,reportId} = this.props;
        if(!reportId || !pageNum){
            return;
        }
        const options = {
            reportId: reportId,
            pageNum: pageNum,
            pageSize: this.state.pageSize || 50
        };
        this.setState({
            isLoading: true
        },() => {
            reportArchivesApi.listReportArchives(options).then(({response,body}) => {
                if(this.isMountedFlag){
                    const {totalCount,pageNum,list,pageSize} = body.reportArchives || {};
                    this.setState({
                        isLoading: false,
                        reportArchives: list,
                        pageNum: pageNum,
                        pageSize: pageSize,
                        totalCount: totalCount
                    });
                }
            }).catch(err => {
                if(this.isMountedFlag){
                    this.setState({
                        isLoading: false
                    });
                    setError(err);
                }
            });
        });
    }

    handleReportArchiveApproveClick(reportArchiveId) { 
        var state = 3; // Archived
        reportArchivesApi.updateReportArchiveState(reportArchiveId, state).then(() => {
            this.reportArchiveListRequest(1);
        });
    }
}

export default reduxUtility.connectComponent({
    component: ArchivedReportListModal,
    stateProps: [
        'lang',
        'appState'
    ],
    actionProps: [
        'setError'
    ]
})