/**
 * Created by Administrator on 2016/6/15.
 */
import React, {Component, PropTypes} from 'react';
import {Link} from 'react-router';
import * as reduxUtility from '../utilities/reduxUtility';
import {Icon} from 'antd';

import PartsSwitch from '../components/PartsSwitch';
import NavMenu from '../components/NavMenu';

function getNavData(url,lang){
    return [{
        id: 'pointChart',
        url: url + 'pointChart',
        name: lang.monitoringPointsChart
    },{
        id: 'details',
        url: url + 'details',
        name: lang.details
    },{
        id: 'points',
        url:  url + 'points',
        name: lang.monitoring
    },{
        id: 'samples',
        url:  url + 'samples',
        name: lang.sample
    },{
        id: 'correlation',
        url:  url + 'correlation',
        name: lang.correlation
    }];
}

class PartMiddleNav extends Component {

    render() {
        const {lang,shopId,onPartIdChange,partId,onRegionIdChange,regionId,current,context,showPartsCascader} = this.props;
        let url = this.getUrl();
        let data = getNavData(url,lang);
        let selectKey = current || data[0].id;
        data.forEach(item => {
            if(current.indexOf(item.id) != -1){
                selectKey = item.id;
            }
        });
        let partsSwitchHtml = '';
        if(!showPartsCascader){
            partsSwitchHtml =  <div>
                <div className='v-middle-logo' onClick={this.handleClick.bind(this)}>
                    <a>
                        <Icon type='bars'></Icon>
                    </a>
                </div>
                <div className='v-middle-part'>
                    <PartsSwitch shopId={shopId} partId={partId} regionId={regionId} onPartIdChange={onPartIdChange} onRegionIdChange={onRegionIdChange}></PartsSwitch>
                </div>
            </div>;
        }
        return (
            <div className='v-two-level-menu'>
                {partsSwitchHtml}
                <div className='v-middle-menu'>
                    <NavMenu data={data} current={selectKey} context={context}></NavMenu>
                </div>
            </div>
        )
    }

    componentWillMount(){
        let {lang,routes,context} = this.props;
        let url = this.getUrl();
        let data = getNavData(url,lang);
        let path = data[0].url;
        if(routes.length == 3){
            data.forEach(item => {
                if(routes[2] && routes[2].path.indexOf(item.id) != -1){
                    path = item.url;
                }
            });
            context.push(path);
        }
    }

    getUrl(){
        const {shopId,partId,regionId} = this.props;
        let url = `/shops/${shopId}/parts/`;
        if(partId && !isNaN(parseInt(partId))){
            url = `/shops/${shopId}/parts/${partId}/`;
        }
        if(regionId && !isNaN(parseInt(regionId))){
            url = `/shops/${shopId}/parts/${partId}/regions/${regionId}/`;
        }
        return url;
    }

    handleClick(){
        if(this.props.onShowPartsTree){
            this.props.onShowPartsTree();
        }
    }
}

export default reduxUtility.connectComponent({
    component: PartMiddleNav,
    stateProps: [
        'lang'
    ],
    actionProps: [
    ]
});