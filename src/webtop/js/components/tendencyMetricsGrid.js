/**
 * Created by jianglei on 2016/3/31.
 */
import React, {Component, PropTypes} from 'react';
import {Table, Icon} from 'antd';

class TendencyMetricGridPage extends Component {
    render() {
        const {statistics} = this.props;
        let rowData = {key: 1};
        Object.assign(rowData, ...statistics)
        console.log(rowData);
        const columns = [{
            title: '测点名称',
            dataIndex: 'name',
            key: 'name',
        }, {
            title: '样本数 ',
            dataIndex: 'samplesCount',
            key: 'samplesCount',
        }, {
            title: '均值',
            dataIndex: 'average',
            key: 'average',
        }, {
            title: 'σ',
            dataIndex: 'sigma',
            key: 'sigma',
        }, {
            title: '6σ',
            dataIndex: 'sixSigma',
            key: 'sixSigma',
        }, {
            title: 'CP',
            dataIndex: 'cp',
            key: 'cp',
        }, {
            title: 'CPK',
            dataIndex: 'cpk',
            key: 'cpk',
        }, {
            title: 'PP',
            dataIndex: 'pp',
            key: 'pp',
        }, {
            title: 'PPK',
            dataIndex: 'ppk',
            key: 'ppk',
        }, {
            title: '最小值',
            dataIndex: 'minimum',
            key: 'minimum',
        }, {
            title: '最大值',
            dataIndex: 'maximum',
            key: 'maximum',
        }, {
            title: '极差',
            dataIndex: 'range',
            key: 'range',
        }, {
            title: '合格率',
            dataIndex: 'percentageOfPass',
            key: 'percentageOfPass',
        }];

        return <Table columns={columns} dataSource={[rowData]} pagination={false}></Table>
    }

}
module.exports = TendencyMetricGridPage;