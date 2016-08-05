/**
 * Created by Administrator on 2016-7-25.
 */
import React, {Component, PropTypes} from 'react';
import {Link} from 'react-router';
import * as reduxUtility from '../utilities/reduxUtility';
import {Icon} from 'antd';

import NavMenu from '../components/NavMenu';
import LinesSwitch from '../components/LinesSwitch';

function getNavData(url,lang){
    return [{
        id: 'stationFixturesReport',
        url: url + '/stationFixturesReport',
        name: lang.fixtureChart
    },{
        id: 'fixtures',
        url: url + '/fixtures',
        name: lang.benchmark
    }];
}

class FixtureNav extends Component {

    render() {
        const {lang,context,urlParams,routes,showFixtureCascader} = this.props;
        let url = this.getFixtureUrl();
        let data = getNavData(url,lang);
        let current = 'stationFixturesReport';
        if(routes && routes[2]){
            data.forEach(item => {
                if((routes[2].path).indexOf(item.id) != -1){
                    current = item.id;
                }
            });
        }

        let fixturesSwitchHtml = '';
        if(!showFixtureCascader){
            fixturesSwitchHtml =  <div>
                <div className='v-middle-logo' onClick={this.handleClick.bind(this)}>
                    <a>
                        <Icon type='bars'></Icon>
                    </a>
                </div>
                <div className='v-middle-part'>
                    <LinesSwitch urlParams={urlParams} context={context} routes={routes}></LinesSwitch>
                </div>
            </div>;
        }
        return (
            <div className='v-two-level-menu'>
                {fixturesSwitchHtml}
                <div className='v-middle-menu'>
                    <NavMenu data={data} current={current} context={context}></NavMenu>
                </div>
            </div>
        )
    }

    componentWillMount(){
        let {lang,routes,context} = this.props;
        if(routes && routes.length == 2){
            let url = this.getFixtureUrl();
            let data = getNavData(url,lang);
            context.router.push(data[0].url);
        }
    }

    getFixtureUrl(){
        const {urlParams} = this.props;
        const {shopId,stationId} = urlParams;
        let url = '';
        if(shopId && !isNaN(parseInt(shopId))){
            url = `/shops/${shopId}/stations`;
            if(stationId && !isNaN(parseInt(stationId))){
                url = url + `/${stationId}`;
            }
        }
        return url;
    }

    handleClick(){
        if(this.props.onShowFixturesTree){
            this.props.onShowFixturesTree();
        }
    }
}

export default reduxUtility.connectComponent({
    component: FixtureNav,
    stateProps: [
        'lang'
    ],
    actionProps: [
        'setError'
    ]
});