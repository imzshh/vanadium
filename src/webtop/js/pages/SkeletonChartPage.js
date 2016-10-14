/**
 * Created by benyue.liu on 2016/10/14.
 */
import React, {Component, PropTypes} from 'react';
import * as reduxUtility from '../utilities/reduxUtility';
import * as webtop from '../utilities/webtopUtility';
import {Modal,Table,Input,Button,Menu,Card,message} from 'antd';

import SkeletonChartSetModal from '../components/SkeletonChartSetModal';
import SkeletonChartViewAndEditBox from '../components/SkeletonChartViewAndEditBox';

class SkeletonChartPage extends Component {

    constructor(props){
        super(props);
        this.state = {
            skeletons: null,
            skeletonChartSetModalVisible: false,
            searchValue: '',
            skeletonId: ''
        };
    }

    render(){
        const {lang,params} = this.props;
        const {skeletons,skeletonId,searchValue,skeletonChartSetModalVisible} = this.state;
        const loopMenu = data => data.map((item) => {
            return <Menu.Item key={item.id}>{item.name}</Menu.Item>;
        });
        let skeletonList = [];
        if(skeletons && skeletons.length){
            skeletonList = skeletons;
        }

        return (
            <div className='v-page-content'>
                <div className='v-pointchart-left-nav'>
                    <div className="v-pointChart-btn">
                        <div className="v-toolbar" style={{margin: '0 12px'}}>
                            <Button onClick={this.handleNewAddSkeletonChartClick.bind(this)}>{lang.newAdd}</Button>
                            <Button onClick={this.handleEditCurrentSkeletonChart.bind(this)}>{lang.edit}</Button>
                            <Button onClick={this.handleDeleteCurrentSkeletonChart.bind(this)}>{lang.delete}</Button>
                            <SkeletonChartSetModal visible={skeletonChartSetModalVisible} params={params} onShowModal={this.handleShowOrHideSkeletonChartSetModal.bind(this)}/>
                        </div>
                    </div>
                    <div className="v-pointChart-search-input">
                        <Input id="largeInput" size="large" placeholder={lang.query} value={searchValue}
                               onChange={this.handleSearchChanged.bind(this)}/>
                    </div>
                    <div className="v-pointChart-point-list">
                        <Menu selectedKeys={[skeletonId + '']} onClick={this.handleSelectMenuItem.bind(this)}>
                            {loopMenu(skeletonList)}
                        </Menu>
                    </div>
                </div>
                <SkeletonChartViewAndEditBox />
            </div>
        )
    }

    componentDidMount(){

    }

    handleNewAddSkeletonChartClick(){
        this.setState({
            skeletonChartSetModalVisible: true
        });
    }

    handleEditCurrentSkeletonChart(){
        this.setState({
            skeletonChartSetModalVisible: true
        });
    }

    handleDeleteCurrentSkeletonChart(){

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
            skeletonId: item.key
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
