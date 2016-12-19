/**
 * Created by benyue.liu on 2016/8/15.
 */
import React, {Component, PropTypes} from 'react';
import * as reduxUtility from '../utilities/reduxUtility';
import * as fixtureApi from "../apis/fixtureApi";

class FixturesIndexPage extends Component {

    constructor(props){
        super(props);
        this.state = {

        };
    }

    render(){
        const {lang} = this.props;
        return(
            <div className="v-no-fixture-prompt">
                {lang.noFixturesData}
            </div>
        )
    }

    componentWillMount(){
        this.getFixturesListRequest();
    }

    componentDidMount(){
        this.isMountedFlag = true;
    }

    componentWillUnmount(){
        this.isMountedFlag = false;
    }

    componentWillReceiveProps(nextProps){
        const {stationId} = nextProps.params;
        if(stationId != this.props.params.stationId){
            this.getFixturesListRequest();
        }
    }

    getFixturesListRequest(){
        const {setError} = this.props;
        const {shopId,stationId} = this.props.params;
        if(stationId){
            fixtureApi.listFixtures(stationId).then(({request,body}) => {
                const fixtures = body.fixtures;
                if(this.isMountedFlag){
                    let url = `/shops/${shopId}/stations/${stationId}/fixtures`;
                    if(fixtures && fixtures.length){
                        url = url + `/${fixtures[0].id}`;
                    }
                    this.context.router.push(url);
                }
            }).catch(err => {
                if(this.isMountedFlag){
                    setError(err);
                }
            })
        }
    }
}

FixturesIndexPage.contextTypes = {
    router: PropTypes.object.isRequired
};

export default reduxUtility.connectComponent({
    component: FixturesIndexPage,
    stateProps: [
        'stationGroups',
        'lang'
    ],
    actionProps: [
        "setError",
        'listStationsRequest'
    ]
});